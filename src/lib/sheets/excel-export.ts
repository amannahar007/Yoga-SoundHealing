import ExcelJS from "exceljs";
import type { EnquiryRow, MemberRow } from "@/lib/supabase/types";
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

export async function buildMembersWorkbookBuffer(members: MemberRow[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ojaswani Yoga & Soundhealing";
  workbook.created = new Date();
  addMembersWorksheet(workbook, members);

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}

export async function buildAdminExportWorkbookBuffer(options: {
  members: MemberRow[];
  enquiries?: EnquiryRow[];
}): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ojaswani Yoga & Soundhealing";
  workbook.created = new Date();

  addMembersWorksheet(workbook, options.members);
  if (options.enquiries) {
    addEnquiriesWorksheet(workbook, options.enquiries);
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
