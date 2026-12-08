import ExcelJS from "exceljs";
import type { MemberRow } from "@/lib/supabase/types";
import {
  escapeSpreadsheetCell,
  formatIstTimestamp,
  resolveClassLabel,
  SHEET_HEADERS,
} from "@/lib/sheets/sync";

export async function buildMembersWorkbookBuffer(members: MemberRow[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ojaswani Yoga & Soundhealing";
  workbook.created = new Date();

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

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };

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

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
