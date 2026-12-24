import type ExcelJS from "exceljs";
import type {
  EnquiryRow,
  MemberRow,
  OrderRow,
  ProfileRow,
  ReviewRow,
} from "@/lib/supabase/types";
import {
  ENQUIRY_SHEET_HEADERS,
  escapeSpreadsheetCell,
  formatIstTimestamp,
  resolveClassLabel,
  SHEET_HEADERS,
} from "@/lib/sheets/sync";

function addMembersWorksheet(workbook: ExcelJS.Workbook, members: MemberRow[]) {
  const sheet = workbook.addWorksheet("Members");
  sheet.columns = [
    { header: SHEET_HEADERS[0], key: "name", width: 26 },
    { header: SHEET_HEADERS[1], key: "email", width: 30 },
    { header: SHEET_HEADERS[2], key: "phone", width: 18 },
    { header: SHEET_HEADERS[3], key: "interestedClass", width: 20 },
    { header: SHEET_HEADERS[4], key: "preferredMode", width: 14 },
    { header: SHEET_HEADERS[5], key: "registeringFor", width: 16 },
    { header: SHEET_HEADERS[6], key: "childName", width: 22 },
    { header: SHEET_HEADERS[7], key: "childAge", width: 12 },
    { header: SHEET_HEADERS[8], key: "verified", width: 10 },
    { header: SHEET_HEADERS[9], key: "waiverAccepted", width: 24 },
    { header: SHEET_HEADERS[10], key: "parentConsent", width: 24 },
    { header: SHEET_HEADERS[11], key: "consentDate", width: 24 },
    { header: SHEET_HEADERS[12], key: "signupDate", width: 24 },
    { header: SHEET_HEADERS[13], key: "status", width: 16 },
    { header: SHEET_HEADERS[14], key: "notes", width: 36 },
  ];

  sheet.getRow(1).font = { bold: true };

  for (const member of members) {
    sheet.addRow({
      name: escapeSpreadsheetCell(member.full_name),
      email: escapeSpreadsheetCell(member.email),
      phone: member.phone,
      interestedClass: escapeSpreadsheetCell(resolveClassLabel(member.interested_class)),
      preferredMode: member.preferred_mode ?? "",
      registeringFor: member.registering_for ?? "Myself",
      childName: member.child_name ? escapeSpreadsheetCell(member.child_name) : "",
      childAge: member.child_age != null ? String(member.child_age) : "",
      verified: member.email_verified_at ? "yes" : "no",
      waiverAccepted: formatIstTimestamp(member.waiver_accepted_at),
      parentConsent: formatIstTimestamp(member.parent_consent_at),
      consentDate: formatIstTimestamp(member.consent_at),
      signupDate: formatIstTimestamp(member.created_at),
      status: member.status ?? "New",
      notes: member.notes ? escapeSpreadsheetCell(member.notes) : "",
    });
  }
}

function addEnquiriesWorksheet(workbook: ExcelJS.Workbook, enquiries: EnquiryRow[]) {
  const sheet = workbook.addWorksheet("Enquiries");
  sheet.columns = [
    { header: ENQUIRY_SHEET_HEADERS[0], key: "createdAt", width: 24 },
    { header: ENQUIRY_SHEET_HEADERS[1], key: "kind", width: 14 },
    { header: ENQUIRY_SHEET_HEADERS[2], key: "topic", width: 28 },
    { header: ENQUIRY_SHEET_HEADERS[3], key: "name", width: 24 },
    { header: ENQUIRY_SHEET_HEADERS[4], key: "email", width: 28 },
    { header: ENQUIRY_SHEET_HEADERS[5], key: "phone", width: 18 },
    { header: ENQUIRY_SHEET_HEADERS[6], key: "mode", width: 12 },
    { header: ENQUIRY_SHEET_HEADERS[7], key: "preferredDate", width: 24 },
    { header: ENQUIRY_SHEET_HEADERS[8], key: "locality", width: 22 },
    { header: ENQUIRY_SHEET_HEADERS[9], key: "company", width: 24 },
    { header: ENQUIRY_SHEET_HEADERS[10], key: "teamSize", width: 14 },
    { header: ENQUIRY_SHEET_HEADERS[11], key: "status", width: 16 },
    { header: ENQUIRY_SHEET_HEADERS[12], key: "notes", width: 40 },
  ];

  sheet.getRow(1).font = { bold: true };

  for (const row of enquiries) {
    const combinedNotes = [row.message, row.notes]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(" | ");

    sheet.addRow({
      createdAt: formatIstTimestamp(row.created_at),
      kind: row.kind,
      topic: escapeSpreadsheetCell(row.target_title || row.target_id || ""),
      name: escapeSpreadsheetCell(row.full_name),
      email: escapeSpreadsheetCell(row.email),
      phone: row.phone,
      mode: row.mode ?? "",
      preferredDate: escapeSpreadsheetCell(row.preferred_date_text),
      locality: escapeSpreadsheetCell(row.locality),
      company: escapeSpreadsheetCell(row.company_name),
      teamSize: escapeSpreadsheetCell(row.team_size),
      status: row.status,
      notes: escapeSpreadsheetCell(combinedNotes),
    });
  }
}

function addOrdersWorksheet(workbook: ExcelJS.Workbook, orders: OrderRow[]) {
  const sheet = workbook.addWorksheet("Orders");
  sheet.columns = [
    { header: "Order ID", key: "id", width: 38 },
    { header: "Created At (IST)", key: "createdAt", width: 24 },
    { header: "Status", key: "status", width: 14 },
    { header: "Subtotal (INR)", key: "subtotal", width: 14 },
    { header: "Shipping (INR)", key: "shipping", width: 14 },
    { header: "Total (INR)", key: "total", width: 14 },
    { header: "Razorpay Order ID", key: "rzpOrderId", width: 26 },
    { header: "Paid At (IST)", key: "paidAt", width: 24 },
    { header: "Shipping City / PIN", key: "cityPin", width: 24 },
  ];

  sheet.getRow(1).font = { bold: true };

  for (const order of orders) {
    sheet.addRow({
      id: order.id,
      createdAt: formatIstTimestamp(order.created_at),
      status: order.status,
      subtotal: order.subtotal_inr,
      shipping: order.shipping_inr,
      total: order.total_inr,
      rzpOrderId: order.razorpay_order_id ?? "",
      paidAt: formatIstTimestamp(order.paid_at),
      cityPin: [order.shipping_city, order.shipping_pincode].filter(Boolean).join(" "),
    });
  }
}

function addReviewsWorksheet(workbook: ExcelJS.Workbook, reviews: ReviewRow[]) {
  const sheet = workbook.addWorksheet("Reviews");
  sheet.columns = [
    { header: "Submitted At (IST)", key: "createdAt", width: 24 },
    { header: "Author Name", key: "authorName", width: 24 },
    { header: "Target Type", key: "targetType", width: 14 },
    { header: "Target ID", key: "targetId", width: 26 },
    { header: "Rating", key: "rating", width: 10 },
    { header: "Verified", key: "verified", width: 10 },
    { header: "Status", key: "status", width: 14 },
    { header: "Review Body", key: "body", width: 48 },
  ];

  sheet.getRow(1).font = { bold: true };

  for (const rev of reviews) {
    sheet.addRow({
      createdAt: formatIstTimestamp(rev.created_at),
      authorName: escapeSpreadsheetCell(rev.author_name),
      targetType: rev.target_type,
      targetId: rev.target_id,
      rating: rev.rating,
      verified: rev.verified ? "yes" : "no",
      status: rev.status,
      body: escapeSpreadsheetCell(rev.body),
    });
  }
}

function addCustomersWorksheet(workbook: ExcelJS.Workbook, profiles: ProfileRow[]) {
  const sheet = workbook.addWorksheet("Customers");
  sheet.columns = [
    { header: "Customer ID", key: "id", width: 38 },
    { header: "Name", key: "name", width: 26 },
    { header: "Email", key: "email", width: 30 },
    { header: "Phone", key: "phone", width: 18 },
    { header: "Policy Version", key: "policyVersion", width: 20 },
    { header: "Joined At (IST)", key: "createdAt", width: 24 },
  ];

  sheet.getRow(1).font = { bold: true };

  for (const profile of profiles) {
    sheet.addRow({
      id: profile.id,
      name: escapeSpreadsheetCell(profile.full_name || ""),
      email: escapeSpreadsheetCell(profile.email || ""),
      phone: profile.phone ?? "",
      policyVersion: profile.consent_policy_version ?? "",
      createdAt: formatIstTimestamp(profile.created_at),
    });
  }
}

async function loadExcelJS(): Promise<typeof ExcelJS> {
  // Cloudflare Workers (unenv) stubs process.umask() to throw on Linux platform,
  // which crashes exceljs's transitive fstream import at module load time even
  // when writing strictly to an in-memory buffer.
  const proc = globalThis.process as unknown as { umask?: (mask?: number) => number };
  if (proc && typeof proc.umask === "function") {
    try {
      proc.umask();
    } catch {
      Object.defineProperty(proc, "umask", {
        value: () => 0o022,
        configurable: true,
        writable: true,
      });
    }
  }
  const mod = await import("exceljs");
  return mod.default ?? (mod as unknown as typeof ExcelJS);
}

export async function buildMembersWorkbookBuffer(members: MemberRow[]): Promise<Buffer> {
  const ExcelJSRuntime = await loadExcelJS();
  const workbook = new ExcelJSRuntime.Workbook();
  workbook.creator = "Ojaswani Yoga & Soundhealing";
  workbook.created = new Date();
  addMembersWorksheet(workbook, members);

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export async function buildAdminExportWorkbookBuffer(options: {
  members: MemberRow[];
  enquiries?: EnquiryRow[];
  orders?: OrderRow[];
  reviews?: ReviewRow[];
  profiles?: ProfileRow[];
}): Promise<Buffer> {
  const ExcelJSRuntime = await loadExcelJS();
  const workbook = new ExcelJSRuntime.Workbook();
  workbook.creator = "Ojaswani Yoga & Soundhealing";
  workbook.created = new Date();

  addMembersWorksheet(workbook, options.members);
  if (options.enquiries) {
    addEnquiriesWorksheet(workbook, options.enquiries);
  }
  if (options.orders) {
    addOrdersWorksheet(workbook, options.orders);
  }
  if (options.reviews) {
    addReviewsWorksheet(workbook, options.reviews);
  }
  if (options.profiles) {
    addCustomersWorksheet(workbook, options.profiles);
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
