"use client";

import { useEffect, useMemo, useState } from "react";
import { getEnabledClasses, resolveClassLabel } from "@content/site";
import { useAuth } from "@/components/AuthProvider";
import { WhatsAppIcon } from "@/components/WhatsAppIcon";
import { formatInr } from "@/lib/format";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import type {
  EnquiryKind,
  EnquiryRow,
  EnquiryStatus,
  LeadStatus,
  MemberRow,
  OrderRow,
  OrderStatus,
  ProfileRow,
  ReviewRow,
  ReviewStatus,
} from "@/lib/supabase/types";
import { buildWhatsAppUrl, formatAdminLeadReplyMessage } from "@/lib/whatsapp";

type AdminTab = "leads" | "enquiries" | "orders" | "reviews" | "customers";

const LEAD_STATUS_OPTIONS: readonly LeadStatus[] = [
  "New",
  "Contacted",
  "Enrolled",
  "Not interested",
];

const ENQUIRY_STATUS_OPTIONS: readonly { value: EnquiryStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "contacted", label: "Contacted" },
  { value: "enrolled", label: "Enrolled" },
  { value: "attended", label: "Attended" },
  { value: "not_interested", label: "Not interested" },
];

const ENQUIRY_KIND_OPTIONS: readonly { value: EnquiryKind; label: string }[] = [
  { value: "booking", label: "Booking" },
  { value: "corporate", label: "Corporate" },
  { value: "retreat", label: "Retreat" },
  { value: "course", label: "Course" },
  { value: "product", label: "Product" },
  { value: "general", label: "General" },
];

interface AdminDashboardProps {
  adminEmail: string;
  initialMembers: MemberRow[];
  initialEnquiries: EnquiryRow[];
  initialOrders: OrderRow[];
  initialReviews: ReviewRow[];
  initialProfiles: ProfileRow[];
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

export function AdminDashboard({
  adminEmail,
  initialMembers,
  initialEnquiries,
  initialOrders,
  initialReviews,
  initialProfiles,
}: AdminDashboardProps) {
  const { signOut } = useAuth();
  const [activeTab, setActiveTab] = useState<AdminTab>("leads");

  const [members, setMembers] = useState<MemberRow[]>(initialMembers);
  const [enquiries, setEnquiries] = useState<EnquiryRow[]>(initialEnquiries);
  const [orders] = useState<OrderRow[]>(initialOrders);
  const [reviews, setReviews] = useState<ReviewRow[]>(initialReviews);
  const [profiles] = useState<ProfileRow[]>(initialProfiles);

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | LeadStatus>("");
  const [enquiryKindFilter, setEnquiryKindFilter] = useState<"" | EnquiryKind>("");
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<"" | EnquiryStatus>("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<"" | OrderStatus>("");
  const [reviewStatusFilter, setReviewStatusFilter] = useState<"" | ReviewStatus>("");

  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [savingRowIds, setSavingRowIds] = useState<Record<string, boolean>>({});
  const [rowMessages, setRowMessages] = useState<Record<string, string>>({});

  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);

  const profileMap = useMemo(() => {
    const map = new Map<string, ProfileRow>();
    for (const p of profiles) {
      map.set(p.id, p);
    }
    return map;
  }, [profiles]);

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
      .channel("admin-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "members" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const inserted = payload.new as MemberRow;
            setMembers((prev) =>
              prev.some((m) => m.id === inserted.id) ? prev : [inserted, ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as MemberRow;
            setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
          } else if (payload.eventType === "DELETE") {
            const deleted = payload.old as { id?: string };
            if (deleted.id) {
              setMembers((prev) => prev.filter((m) => m.id !== deleted.id));
            }
          }
        }
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "enquiries" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const inserted = payload.new as EnquiryRow;
            setEnquiries((prev) =>
              prev.some((eq) => eq.id === inserted.id) ? prev : [inserted, ...prev]
            );
          } else if (payload.eventType === "UPDATE") {
            const updated = payload.new as EnquiryRow;
            setEnquiries((prev) => prev.map((eq) => (eq.id === updated.id ? updated : eq)));
          }
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, []);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      if (classFilter && m.interested_class !== classFilter) return false;
      const rowStatus: LeadStatus = m.status ?? "New";
      if (statusFilter && rowStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        m.full_name.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        m.phone.toLowerCase().includes(q) ||
        (m.child_name ?? "").toLowerCase().includes(q) ||
        (m.notes ?? "").toLowerCase().includes(q)
      );
    });
  }, [members, search, classFilter, statusFilter]);

  const filteredEnquiries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enquiries.filter((eq) => {
      if (enquiryKindFilter && eq.kind !== enquiryKindFilter) return false;
      if (enquiryStatusFilter && eq.status !== enquiryStatusFilter) return false;
      if (!q) return true;
      return (
        eq.full_name.toLowerCase().includes(q) ||
        eq.email.toLowerCase().includes(q) ||
        eq.phone.toLowerCase().includes(q) ||
        eq.target_title.toLowerCase().includes(q) ||
        eq.company_name.toLowerCase().includes(q) ||
        eq.locality.toLowerCase().includes(q) ||
        eq.notes.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enquiryKindFilter, enquiryStatusFilter, search]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderStatusFilter && order.status !== orderStatusFilter) return false;
      if (!q) return true;
      const customer = profileMap.get(order.user_id);
      return (
        order.id.toLowerCase().includes(q) ||
        (order.razorpay_order_id ?? "").toLowerCase().includes(q) ||
        order.shipping_name.toLowerCase().includes(q) ||
        order.shipping_pincode.toLowerCase().includes(q) ||
        (customer?.full_name ?? "").toLowerCase().includes(q) ||
        (customer?.email ?? "").toLowerCase().includes(q)
      );
    });
  }, [orders, orderStatusFilter, profileMap, search]);

  const filteredReviews = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((rev) => {
      if (reviewStatusFilter && rev.status !== reviewStatusFilter) return false;
      if (!q) return true;
      return (
        rev.author_name.toLowerCase().includes(q) ||
        rev.target_id.toLowerCase().includes(q) ||
        rev.body.toLowerCase().includes(q)
      );
    });
  }, [reviews, reviewStatusFilter, search]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (!q) return true;
      return (
        p.full_name.toLowerCase().includes(q) ||
        (p.email ?? "").toLowerCase().includes(q) ||
        (p.phone ?? "").toLowerCase().includes(q)
      );
    });
  }, [profiles, search]);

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
      const data = (await res.json()) as { ok?: boolean; member?: MemberRow; error?: string };
      if (!res.ok || !data.ok || !data.member) {
        setRowMessages((prev) => ({ ...prev, [id]: data.error ?? "Update failed." }));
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

  async function updateEnquiryRecord(
    id: string,
    payload: { status?: EnquiryStatus; notes?: string }
  ) {
    setSavingRowIds((prev) => ({ ...prev, [id]: true }));
    setRowMessages((prev) => ({ ...prev, [id]: "" }));

    try {
      const res = await fetch(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { ok?: boolean; enquiry?: EnquiryRow; error?: string };
      if (!res.ok || !data.ok || !data.enquiry) {
        setRowMessages((prev) => ({ ...prev, [id]: data.error ?? "Update failed." }));
        return;
      }
      const saved = data.enquiry;
      setEnquiries((prev) => prev.map((eq) => (eq.id === id ? saved : eq)));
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

  async function moderateReview(id: string, status: ReviewStatus) {
    setSavingRowIds((prev) => ({ ...prev, [id]: true }));
    setRowMessages((prev) => ({ ...prev, [id]: "" }));
    try {
      const res = await fetch(`/api/admin/reviews/${encodeURIComponent(id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { ok?: boolean; review?: ReviewRow; error?: string };
      if (!res.ok || !data.ok || !data.review) {
        setRowMessages((prev) => ({ ...prev, [id]: data.error ?? "Moderation failed." }));
        return;
      }
      const saved = data.review;
      setReviews((prev) => prev.map((rev) => (rev.id === id ? saved : rev)));
      setRowMessages((prev) => ({ ...prev, [id]: `Marked ${status}` }));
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
    await signOut();
  }

  const tabs: Array<{ id: AdminTab; label: string; count: number }> = [
    { id: "leads", label: "Leads", count: members.length },
    { id: "enquiries", label: "Enquiries", count: enquiries.length },
    { id: "orders", label: "Orders", count: orders.length },
    { id: "reviews", label: "Reviews", count: reviews.length },
    { id: "customers", label: "Customers", count: profiles.length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b hairline pb-6 sm:flex-row sm:items-center">
        <div>
          <p className="font-ui text-xs uppercase tracking-[0.16em] text-[var(--green-muted)]">
            Signed in as {adminEmail}
          </p>
          <p className="mt-1 text-sm text-[var(--green-muted)]">
            Leads: {members.length} , Enquiries: {enquiries.length} , Orders: {orders.length} ,
            Pending Reviews: {reviews.filter((r) => r.status === "pending").length}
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

      {/* Workspace Tabs */}
      <div role="tablist" aria-label="Admin sections" className="flex flex-wrap gap-2 border-b hairline pb-4">
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveTab(tab.id)}
              className={`rounded-[3px] border px-4 py-2 font-ui text-xs uppercase tracking-[0.12em] transition-colors ${
                isSelected
                  ? "border-[var(--green)] bg-[var(--green)] text-[var(--cream)]"
                  : "hairline bg-[var(--cream-light)] text-[var(--green)] hover:border-[var(--green)]"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          );
        })}
      </div>

      {/* Shared search + active tab filters */}
      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <label
            htmlFor="admin-search"
            className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
          >
            Search Active Tab
          </label>
          <input
            id="admin-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="control-input mt-2"
          />
        </div>

        {activeTab === "leads" ? (
          <>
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
          </>
        ) : null}

        {activeTab === "enquiries" ? (
          <>
            <div>
              <label
                htmlFor="admin-enq-kind"
                className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
              >
                Filter by Kind
              </label>
              <select
                id="admin-enq-kind"
                value={enquiryKindFilter}
                onChange={(e) => setEnquiryKindFilter(e.target.value as "" | EnquiryKind)}
                className="control-input mt-2"
              >
                <option value="">All enquiry kinds</option>
                {ENQUIRY_KIND_OPTIONS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="admin-enq-status"
                className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
              >
                Filter by Status
              </label>
              <select
                id="admin-enq-status"
                value={enquiryStatusFilter}
                onChange={(e) => setEnquiryStatusFilter(e.target.value as "" | EnquiryStatus)}
                className="control-input mt-2"
              >
                <option value="">All statuses</option>
                {ENQUIRY_STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        ) : null}

        {activeTab === "orders" ? (
          <div>
            <label
              htmlFor="admin-order-status"
              className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
            >
              Order Status
            </label>
            <select
              id="admin-order-status"
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value as "" | OrderStatus)}
              className="control-input mt-2"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="paid">Paid</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        ) : null}

        {activeTab === "reviews" ? (
          <div>
            <label
              htmlFor="admin-review-status"
              className="block font-ui text-xs uppercase tracking-[0.14em] text-[var(--green)]"
            >
              Moderation Status
            </label>
            <select
              id="admin-review-status"
              value={reviewStatusFilter}
              onChange={(e) => setReviewStatusFilter(e.target.value as "" | ReviewStatus)}
              className="control-input mt-2"
            >
              <option value="">All reviews</option>
              <option value="pending">Pending moderation</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        ) : null}
      </div>

      {/* LEADS TAB */}
      {activeTab === "leads" ? (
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
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[var(--green-muted)]">
                    No matching member records found.
                  </td>
                </tr>
              ) : (
                filteredMembers.map((member) => {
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
                    message: formatAdminLeadReplyMessage(member.full_name, classLabel || undefined),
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
                        <p className="font-medium text-[var(--green)]">{classLabel || "General"}</p>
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
                        <div className="min-w-[200px] space-y-2">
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
      ) : null}

      {/* ENQUIRIES TAB */}
      {activeTab === "enquiries" ? (
        <div className="overflow-x-auto rounded-[3px] border hairline bg-[var(--cream-light)]">
          <table className="w-full min-w-[980px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b hairline bg-[var(--cream-soft)] font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
                <th className="px-4 py-3">Enquirer</th>
                <th className="px-4 py-3">Topic &amp; Details</th>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Status &amp; Reply</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Received</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[var(--green-muted)]">
                    No matching enquiry records found.
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((eq) => {
                  const draftKey = `eq:${eq.id}`;
                  const currentNotes = noteDrafts[draftKey] ?? eq.notes;
                  const isNotesDirty =
                    noteDrafts[draftKey] !== undefined && noteDrafts[draftKey] !== eq.notes;
                  const isSaving = Boolean(savingRowIds[draftKey]);
                  const rowMsg = rowMessages[draftKey];
                  const waReplyHref = buildWhatsAppUrl({
                    phoneE164: eq.phone,
                    message: `Namaste ${eq.full_name}, thank you for your enquiry${eq.target_title ? ` regarding ${eq.target_title}` : ""} with Ojaswani Yoga & Soundhealing.`,
                  });

                  return (
                    <tr key={eq.id} className="border-t hairline align-top">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--green)]">{eq.full_name}</p>
                        <p className="mt-1 font-ui text-[11px] uppercase tracking-[0.12em] text-[var(--green-muted)]">
                          {eq.kind}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-xs space-y-1">
                        <p className="font-medium text-[var(--green)]">
                          {eq.target_title || eq.target_id || "General enquiry"}
                        </p>
                        {eq.mode ? <p className="text-[var(--green-muted)]">Mode: {eq.mode}</p> : null}
                        {eq.preferred_date_text ? (
                          <p className="text-[var(--green-muted)]">Timing: {eq.preferred_date_text}</p>
                        ) : null}
                        {eq.locality ? (
                          <p className="text-[var(--green-muted)]">Locality: {eq.locality}</p>
                        ) : null}
                        {eq.company_name ? (
                          <p className="text-[var(--green-muted)]">
                            Organisation: {eq.company_name}
                            {eq.team_size ? ` (${eq.team_size})` : ""}
                          </p>
                        ) : null}
                        {eq.message ? <p className="pt-1 text-[var(--green)]">{eq.message}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <p>{eq.email}</p>
                        <p className="mt-1 font-mono">{eq.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="space-y-2">
                          <label htmlFor={`enq-status-${eq.id}`} className="sr-only">
                            Status for {eq.full_name}
                          </label>
                          <select
                            id={`enq-status-${eq.id}`}
                            value={eq.status}
                            disabled={Boolean(savingRowIds[eq.id])}
                            onChange={(e) => {
                              void updateEnquiryRecord(eq.id, {
                                status: e.target.value as EnquiryStatus,
                              });
                            }}
                            className="control-input py-1.5 text-xs"
                          >
                            {ENQUIRY_STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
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
                          {rowMessages[eq.id] ? (
                            <p className="text-xs text-[var(--green-muted)]">{rowMessages[eq.id]}</p>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="min-w-[200px] space-y-2">
                          <label htmlFor={`enq-notes-${eq.id}`} className="sr-only">
                            Notes for {eq.full_name}
                          </label>
                          <textarea
                            id={`enq-notes-${eq.id}`}
                            rows={2}
                            maxLength={2000}
                            value={currentNotes}
                            disabled={isSaving}
                            onChange={(e) =>
                              setNoteDrafts((prev) => ({
                                ...prev,
                                [draftKey]: e.target.value,
                              }))
                            }
                            className="control-input py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            disabled={isSaving || !isNotesDirty}
                            onClick={() => {
                              void updateEnquiryRecord(eq.id, { notes: currentNotes });
                            }}
                            className="rounded-[3px] border border-[var(--green)] bg-[var(--cream)] px-3 py-1 font-ui text-xs uppercase tracking-[0.1em] text-[var(--green)] transition-colors hover:bg-[var(--cream-soft)] disabled:opacity-45"
                          >
                            {isSaving ? "Saving..." : "Save Note"}
                          </button>
                          {rowMsg ? (
                            <p className="text-xs text-[var(--green-muted)]">{rowMsg}</p>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs">{formatDateCell(eq.created_at)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* ORDERS TAB */}
      {activeTab === "orders" ? (
        <div className="overflow-x-auto rounded-[3px] border hairline bg-[var(--cream-light)]">
          <table className="w-full min-w-[820px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b hairline bg-[var(--cream-soft)] font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
                <th className="px-4 py-3">Order Ref</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Gateway Ref</th>
                <th className="px-4 py-3">Created</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[var(--green-muted)]">
                    No matching orders found.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const customer = profileMap.get(order.user_id);
                  return (
                    <tr key={order.id} className="border-t hairline align-top text-xs">
                      <td className="px-4 py-3 font-mono">{order.id.slice(0, 8)}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--green)]">
                          {order.shipping_name || customer?.full_name || "Customer"}
                        </p>
                        {customer?.email ? <p className="text-[var(--green-muted)]">{customer.email}</p> : null}
                        {order.shipping_pincode ? (
                          <p className="text-[var(--green-muted)]">
                            {order.shipping_city} {order.shipping_pincode}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 font-medium">{formatInr(order.total_inr)}</td>
                      <td className="px-4 py-3 uppercase font-ui tracking-[0.1em]">{order.status}</td>
                      <td className="px-4 py-3 font-mono">{order.razorpay_order_id ?? ""}</td>
                      <td className="px-4 py-3">{formatDateCell(order.created_at)}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* REVIEWS TAB */}
      {activeTab === "reviews" ? (
        <div className="overflow-x-auto rounded-[3px] border hairline bg-[var(--cream-light)]">
          <table className="w-full min-w-[860px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b hairline bg-[var(--cream-soft)] font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">Target</th>
                <th className="px-4 py-3">Rating &amp; Review</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Moderation</th>
              </tr>
            </thead>
            <tbody>
              {filteredReviews.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[var(--green-muted)]">
                    No matching reviews found.
                  </td>
                </tr>
              ) : (
                filteredReviews.map((rev) => {
                  const busy = Boolean(savingRowIds[rev.id]);
                  return (
                    <tr key={rev.id} className="border-t hairline align-top text-xs">
                      <td className="px-4 py-3">
                        <p className="font-medium text-[var(--green)]">{rev.author_name}</p>
                        <p className="mt-1 text-[var(--green-muted)]">
                          Verified: {rev.verified ? "yes" : "no"}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="uppercase font-ui tracking-[0.1em] text-[var(--green-muted)]">
                          {rev.target_type}
                        </p>
                        <p className="mt-1 font-medium text-[var(--green)]">
                          {resolveClassLabel(rev.target_id)}
                        </p>
                      </td>
                      <td className="max-w-md px-4 py-3">
                        <p className="font-medium text-[var(--green)]">{rev.rating} / 5</p>
                        <p className="mt-1 leading-relaxed text-[var(--green)]">{rev.body}</p>
                      </td>
                      <td className="px-4 py-3 uppercase font-ui tracking-[0.1em]">
                        {rev.status}
                        {rowMessages[rev.id] ? (
                          <p className="mt-1 normal-case text-[var(--green-muted)]">
                            {rowMessages[rev.id]}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            disabled={busy || rev.status === "approved"}
                            onClick={() => void moderateReview(rev.id, "approved")}
                            className="rounded-[3px] border border-[var(--green)] bg-[var(--green)] px-3 py-1 font-ui text-[11px] uppercase tracking-[0.1em] text-[var(--cream)] disabled:opacity-45"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={busy || rev.status === "rejected"}
                            onClick={() => void moderateReview(rev.id, "rejected")}
                            className="rounded-[3px] border border-[var(--green)] px-3 py-1 font-ui text-[11px] uppercase tracking-[0.1em] text-[var(--green)] disabled:opacity-45"
                          >
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* CUSTOMERS TAB */}
      {activeTab === "customers" ? (
        <div className="overflow-x-auto rounded-[3px] border hairline bg-[var(--cream-light)]">
          <table className="w-full min-w-[780px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b hairline bg-[var(--cream-soft)] font-ui text-xs uppercase tracking-[0.12em] text-[var(--green)]">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Policy Version</th>
                <th className="px-4 py-3">Account Created</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-[var(--green-muted)]">
                    No matching customer profiles found.
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((cust) => (
                  <tr key={cust.id} className="border-t hairline align-top text-xs">
                    <td className="px-4 py-3 font-medium text-[var(--green)]">
                      {cust.full_name || "Unnamed member"}
                    </td>
                    <td className="px-4 py-3">{cust.email ?? ""}</td>
                    <td className="px-4 py-3 font-mono">{cust.phone ?? ""}</td>
                    <td className="px-4 py-3">{cust.consent_policy_version ?? ""}</td>
                    <td className="px-4 py-3">{formatDateCell(cust.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
