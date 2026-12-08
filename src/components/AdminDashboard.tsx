"use client";

import { useEffect, useMemo, useState } from "react";
import { getEnabledClasses, resolveClassLabel } from "@content/site";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { LeadStatus, MemberRow } from "@/lib/supabase/types";
import { buildWhatsAppUrl, formatAdminLeadReplyMessage } from "@/lib/whatsapp";

const LEAD_STATUS_OPTIONS: readonly LeadStatus[] = [
  "New",
  "Contacted",
  "Enrolled",
  "Not interested",
];

interface AdminDashboardProps {
  adminEmail: string;
  initialMembers: MemberRow[];
}

function formatDateCell(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

export function AdminDashboard({ adminEmail, initialMembers }: AdminDashboardProps) {
  const [members, setMembers] = useState<MemberRow[]>(initialMembers);
  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | LeadStatus>("");
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingRowIds, setSavingRowIds] = useState<Record<string, boolean>>({});
  const [rowMessages, setRowMessages] = useState<Record<string, string>>({});
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const classFilterOptions = useMemo(() => {
    const enabled = getEnabledClasses().map((c) => ({ id: c.id, label: c.title }));
    const seen = new Set(enabled.map((c) => c.id));
    for (const m of members) {
      if (m.interested_class && !seen.has(m.interested_class)) {
        seen.add(m.interested_class);
        enabled.push({
          id: m.interested_class,
          label: resolveClassLabel(m.interested_class),
        });
      }
    }
    return enabled;
  }, [members]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel("members-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "members" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const inserted = payload.new as MemberRow;
            setMembers((prev) => {
              if (prev.some((m) => m.id === inserted.id)) return prev;
              return [inserted, ...prev];
            });
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as MemberRow;
            setMembers((prev) =>
              prev.map((m) => (m.id === updated.id ? updated : m))
            );
          } else if (payload.eventType === "DELETE") {
            const deleted = payload.old as { id?: string };
            if (deleted.id) {
              setMembers((prev) => prev.filter((m) => m.id !== deleted.id));
            }
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (classFilter && m.interested_class !== classFilter) {
        return false;
      }
      const rowStatus: LeadStatus = m.status ?? "New";
      if (statusFilter && rowStatus !== statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        (m.child_name ?? "").toLowerCase().includes(q) ||
        (m.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, search, classFilter, statusFilter]);

  async function updateMemberRecord(
    id: string,
    payload: { status?: LeadStatus; notes?: string }
  ) {
    setSavingRowIds((prev) => ({ ...prev, [id]: true }));
    setRowMessages((prev) => ({ ...prev, [id]: "" }));

    try {
      const res = await fetch(`/api/admin/members/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        member?: MemberRow;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.member) {
        setRowMessages((prev) => ({
          ...prev,
          [id]: data.error ?? "Update failed.",
        }));
        return;
      }

      const saved = data.member;
      setMembers((prev) => prev.map((m) => (m.id === id ? saved : m)));
      if (payload.notes !== undefined) {
        setNoteDrafts((prev) => {
          const next = { ...prev };
          delete next[id];
          return next;
        });
      }
      setRowMessages((prev) => ({ ...prev, [id]: "Saved" }));
    } catch {
      setRowMessages((prev) => ({ ...prev, [id]: "Network error" }));
    } finally {
      setSavingRowIds((prev) => ({ ...prev, [id]: false }));
    }
  }

  async function handleManualSync() {
    setSyncing(true);
    setSyncStatus(null);
    try {
      const res = await fetch("/api/admin/sync", { method: "POST" });
      const data = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        processed?: number;
        synced?: number;
        failed?: number;
      };
      if (!res.ok || !data.ok) {
        setSyncStatus("Sheet sync request failed.");
        return;
      }
      if (!data.configured) {
        setSyncStatus("Google Sheets environment variables are not configured yet.");
        return;
      }
      setSyncStatus(
        `Processed ${data.processed ?? 0}, synced ${data.synced ?? 0}, failed ${data.failed ?? 0}.`
      );
    } catch {
      setSyncStatus("Could not reach the sync endpoint.");
    } finally {
      setSyncing(false);
    }
  }

  async function handleSignOut() {
    const supabase = getSupabaseBrowserClient();
    await supabase.auth.signOut();
    window.location.reload();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
            Signed in as {adminEmail}
          </p>
          <p className="mt-1 text-sm text-[var(--green-muted)]">
            Showing {filtered.length} of {members.length} records
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleManualSync}
            disabled={syncing}
            className="btn-secondary disabled:opacity-60"
          >
            {syncing ? "Syncing..." : "Sync Google Sheet"}
          </button>
          <a href="/api/admin/export" className="btn-primary">
            Download .xlsx
          </a>
          <button type="button" onClick={handleSignOut} className="btn-secondary">
            Sign Out
          </button>
        </div>
      </div>

      {syncStatus && (
        <div
          role="status"
          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream-light)] p-3 text-sm text-[var(--green)]"
        >
          {syncStatus}
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="admin-search"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            Search Members
          </label>
          <input
            id="admin-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="control-input mt-2"
          />
        </div>

        <div>
          <label
            htmlFor="admin-class-filter"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            Filter by Class
          </label>
          <select
            id="admin-class-filter"
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="control-input mt-2"
          >
            <option value="">All classes</option>
            {classFilterOptions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="admin-status-filter"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            Filter by Status
          </label>
          <select
            id="admin-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as "" | LeadStatus)}
            className="control-input mt-2"
          >
            <option value="">All statuses</option>
            {LEAD_STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="overflow-x-auto rounded-[3px] border hairline bg-[var(--cream-light)]">
        <table className="w-full min-w-[980px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b hairline bg-[var(--cream-soft)] font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
              <th className="px-4 py-3">Lead</th>
              <th className="px-4 py-3">Class &amp; Mode</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">Status &amp; Reply</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3">Signup &amp; Sync</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[var(--green-muted)]">
                  No matching member records found.
                </td>
              </tr>
            ) : (
              filtered.map((member) => {
                const classLabel = resolveClassLabel(member.interested_class);
                const currentStatus: LeadStatus = member.status ?? "New";
                const currentNotes = noteDrafts[member.id] ?? (member.notes ?? "");
                const isNotesDirty =
                  noteDrafts[member.id] !== undefined &&
                  noteDrafts[member.id] !== (member.notes ?? "");
                const isSaving = Boolean(savingRowIds[member.id]);
                const rowMsg = rowMessages[member.id];
                const waReplyHref = buildWhatsAppUrl({
                  phoneE164: member.phone,
                  message: formatAdminLeadReplyMessage(
                    member.full_name,
                    classLabel || undefined
                  ),
                });

                return (
                  <tr key={member.id} className="border-t hairline align-top">
                    <td className="px-4 py-3">
                      <p className="font-medium text-[var(--green)]">{member.full_name}</p>
                      <p className="mt-1 text-xs text-[var(--green-muted)]">
                        {member.registering_for === "My child"
                          ? `Child: ${member.child_name ?? ""} (${member.child_age ?? ""}y)`
                          : "Self"}
                      </p>
                      <p className="mt-1 text-xs text-[var(--green-muted)]">
                        Waiver: {member.waiver_accepted_at ? "yes" : "no"}
                      </p>
                    </td>

                    <td className="px-4 py-3 text-xs">
                      <p className="font-medium text-[var(--green)]">
                        {classLabel || "General"}
                      </p>
                      {member.preferred_mode ? (
                        <p className="mt-1 text-[var(--green-muted)]">{member.preferred_mode}</p>
                      ) : null}
                    </td>

                    <td className="px-4 py-3 text-xs">
                      <p className="text-[var(--green)]">{member.email}</p>
                      <p className="mt-1 font-mono text-[var(--green)]">{member.phone}</p>
                      <p className="mt-1 text-[var(--green-muted)]">
                        Verified: {member.email_verified_at ? "yes" : "no"}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <div className="space-y-2">
                        <label htmlFor={`status-${member.id}`} className="sr-only">
                          Lead status for {member.full_name}
                        </label>
                        <select
                          id={`status-${member.id}`}
                          value={currentStatus}
                          disabled={isSaving}
                          onChange={(e) => {
                            void updateMemberRecord(member.id, {
                              status: e.target.value as LeadStatus,
                            });
                          }}
                          className="control-input py-1.5 text-xs"
                        >
                          {LEAD_STATUS_OPTIONS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>

                        {waReplyHref ? (
                          <a
                            href={waReplyHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[3px] border border-[var(--green)] px-2.5 py-1.5 font-ui text-xs uppercase tracking-[0.08em] text-[var(--green)] transition-colors hover:bg-[var(--cream-soft)]"
                          >
                            <WhatsAppIcon className="h-3.5 w-3.5 shrink-0" />
                            <span>WhatsApp Reply</span>
                          </a>
                        ) : null}

                        {rowMsg ? (
                          <p className="text-xs text-[var(--green-muted)]">{rowMsg}</p>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <div className="space-y-2 min-w-[200px]">
                        <label htmlFor={`notes-${member.id}`} className="sr-only">
                          Notes for {member.full_name}
                        </label>
                        <textarea
                          id={`notes-${member.id}`}
                          rows={2}
                          maxLength={2000}
                          value={currentNotes}
                          disabled={isSaving}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [member.id]: e.target.value,
                            }))
                          }
                          className="control-input py-1.5 text-xs"
                        />
                        <button
                          type="button"
                          disabled={isSaving || !isNotesDirty}
                          onClick={() => {
                            void updateMemberRecord(member.id, { notes: currentNotes });
                          }}
                          className="rounded-[3px] border border-[var(--green)] bg-[var(--cream)] px-3 py-1 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)] transition-colors hover:bg-[var(--cream-soft)] disabled:opacity-45"
                        >
                          {isSaving ? "Saving..." : "Save Note"}
                        </button>
                      </div>
                    </td>

                    <td className="px-4 py-3 text-xs">
                      <p className="text-[var(--green)]">{formatDateCell(member.created_at)}</p>
                      <p className="mt-1 text-[var(--green-muted)]">
                        {member.sheet_synced_at
                          ? `Synced (${formatDateCell(member.sheet_synced_at)})`
                          : `Pending (attempts: ${member.sheet_sync_attempts})`}
                      </p>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
