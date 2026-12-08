"use client";

import { useEffect, useMemo, useState } from "react";
import { resolveClassLabel } from "@content/site";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type { MemberRow } from "@/lib/supabase/types";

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
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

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
    if (!q) return members;
    return members.filter(
      (m) =>
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q)
    );
  }, [members, search]);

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
            Total rows in database: {members.length}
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
          className="control-input mt-2 max-w-md"
        />
      </div>

      <div className="overflow-x-auto rounded-[3px] border hairline bg-[var(--cream-light)]">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b hairline bg-[var(--cream-soft)] font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Class &amp; Mode</th>
              <th className="px-4 py-3">Participant</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Phone</th>
              <th className="px-4 py-3">Verified</th>
              <th className="px-4 py-3">Waiver</th>
              <th className="px-4 py-3">Signup Date</th>
              <th className="px-4 py-3">Sheet Sync</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-[var(--green-muted)]">
                  No matching member records found.
                </td>
              </tr>
            ) : (
              filtered.map((member) => (
                <tr key={member.id} className="border-t hairline">
                  <td className="px-4 py-3 font-medium">{member.full_name}</td>
                  <td className="px-4 py-3 text-xs">
                    {resolveClassLabel(member.interested_class) || "General"}
                    {member.preferred_mode ? ` (${member.preferred_mode})` : ""}
                  </td>
                  <td className="px-4 py-3 text-xs">
                    {member.registering_for === "My child"
                      ? `Child: ${member.child_name ?? ""} (${member.child_age ?? ""}y)`
                      : "Self"}
                  </td>
                  <td className="px-4 py-3">{member.email}</td>
                  <td className="px-4 py-3 font-mono text-xs">{member.phone}</td>
                  <td className="px-4 py-3">{member.email_verified_at ? "yes" : "no"}</td>
                  <td className="px-4 py-3 text-xs">
                    {member.waiver_accepted_at ? "yes" : "no"}
                  </td>
                  <td className="px-4 py-3 text-xs">{formatDateCell(member.created_at)}</td>
                  <td className="px-4 py-3 text-xs">
                    {member.sheet_synced_at
                      ? `Synced (${formatDateCell(member.sheet_synced_at)})`
                      : `Pending (attempts: ${member.sheet_sync_attempts})`}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
