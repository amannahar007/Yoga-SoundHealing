import ExcelJS from "exceljs";
import { describe, expect, it } from "vitest";
import { buildMembersWorkbookBuffer } from "../src/lib/sheets/excel-export";
import {
  escapeSpreadsheetCell,
  memberToSheetRow,
  SHEET_HEADERS,
} from "../src/lib/sheets/sync";
import type { MemberRow } from "../src/lib/supabase/types";

const sampleMember: MemberRow = {
  id: "00000000-0000-0000-0000-000000000001",
  full_name: "Asha Patel",
  email: "asha@example.com",
  phone: "+919876543210",
  consent_at: "2026-12-07T04:30:00.000Z",
  consent_policy_version: "2026-12-07-v1",
  email_verified_at: "2026-12-07T04:35:00.000Z",
  created_at: "2026-12-07T04:30:00.000Z",
  sheet_synced_at: null,
  sheet_sync_attempts: 0,
};

describe("Google Sheets mapping and ExcelJS export", () => {
  it("formats member rows with exact columns and verified state", () => {
    const row = memberToSheetRow(sampleMember);
    expect(row).toHaveLength(6);
    expect(row[0]).toBe("Asha Patel");
    expect(row[1]).toBe("asha@example.com");
    expect(row[2]).toBe("+919876543210");
    expect(row[3]).toBe("yes");
    expect(row[4]).toContain("IST");
    expect(row[5]).toContain("IST");

    const unverifiedRow = memberToSheetRow({ ...sampleMember, email_verified_at: null });
    expect(unverifiedRow[3]).toBe("no");
  });

  it("neutralizes spreadsheet formula prefixes", () => {
    expect(escapeSpreadsheetCell("=SUM(A1:A2)")).toBe("'=SUM(A1:A2)");
    expect(escapeSpreadsheetCell("+919876543210")).toBe("'+919876543210");
    expect(escapeSpreadsheetCell("Asha")).toBe("Asha");
  });

  it("builds a valid .xlsx workbook using ExcelJS", async () => {
    const buffer = await buildMembersWorkbookBuffer([sampleMember]);
    const wb = new ExcelJS.Workbook();
    const ab = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength
    ) as ArrayBuffer;
    await wb.xlsx.load(ab);
    const sheet = wb.getWorksheet("Members");
    expect(sheet).toBeDefined();
    expect(sheet?.getRow(1).values).toEqual([undefined, ...SHEET_HEADERS]);
    expect(sheet?.getRow(2).getCell(1).value).toBe("Asha Patel");
    expect(sheet?.getRow(2).getCell(3).value).toBe("+919876543210");
    expect(sheet?.getRow(2).getCell(4).value).toBe("yes");
  });
});
