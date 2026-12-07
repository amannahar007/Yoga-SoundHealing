import ExcelJS from "exceljs";
import type { MemberRow } from "@/lib/supabase/types";
import { escapeSpreadsheetCell, formatIstTimestamp, SHEET_HEADERS } from "@/lib/sheets/sync";

export async function buildMembersWorkbookBuffer(members: MemberRow[]): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Ojaswani Yoga & Soundhealing";
  workbook.created = new Date();

  const sheet = workbook.addWorksheet("Members");
  sheet.columns = [
    { header: SHEET_HEADERS[0], key: "name", width: 28 },
    { header: SHEET_HEADERS[1], key: "email", width: 32 },
    { header: SHEET_HEADERS[2], key: "phone", width: 18 },
    { header: SHEET_HEADERS[3], key: "verified", width: 12 },
    { header: SHEET_HEADERS[4], key: "consentDate", width: 24 },
    { header: SHEET_HEADERS[5], key: "signupDate", width: 24 },
  ];

  const headerRow = sheet.getRow(1);
  headerRow.font = { bold: true };

  for (const member of members) {
    sheet.addRow({
      name: escapeSpreadsheetCell(member.full_name),
      email: escapeSpreadsheetCell(member.email),
      phone: member.phone,
      verified: member.email_verified_at ? "yes" : "no",
      consentDate: formatIstTimestamp(member.consent_at),
      signupDate: formatIstTimestamp(member.created_at),
    });
  }

  const arrayBuffer = await workbook.xlsx.writeBuffer();
  return Buffer.from(arrayBuffer);
}
