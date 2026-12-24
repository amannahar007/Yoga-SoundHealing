import crypto from "node:crypto";
import ExcelJS from "exceljs";
import { describe, expect, it, vi } from "vitest";
import { buildMembersWorkbookBuffer } from "../src/lib/sheets/excel-export";
import {
  createServiceAccountJwtAssertion,
  getGoogleServiceAccountToken,
} from "../src/lib/sheets/google-token";
import {
  buildMemberSheetKey,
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
  interested_class: "yoga-women",
  preferred_mode: "Offline",
  registering_for: "Myself",
  child_name: null,
  child_age: null,
  waiver_accepted_at: "2026-12-08T04:30:00.000Z",
  parent_consent_at: null,
  consent_at: "2026-12-08T04:30:00.000Z",
  consent_policy_version: "2026-12-08-v2",
  email_verified_at: "2026-12-08T04:35:00.000Z",
  created_at: "2026-12-08T04:30:00.000Z",
  sheet_synced_at: null,
  sheet_sync_attempts: 0,
  status: "Contacted",
  notes: "Prefers morning batch",
};

describe("Google Sheets mapping and ExcelJS export", () => {
  it("formats member rows with class, mode, child columns, waiver, and verified state", () => {
    const row = memberToSheetRow(sampleMember);
    expect(row).toHaveLength(SHEET_HEADERS.length);
    expect(row[0]).toBe("Asha Patel");
    expect(row[1]).toBe("asha@example.com");
    expect(row[2]).toBe("+919876543210");
    expect(row[3]).toBe("Yoga for Women");
    expect(row[4]).toBe("Offline");
    expect(row[5]).toBe("Myself");
    expect(row[8]).toBe("yes");
    expect(row[9]).toContain("IST");
    expect(row[13]).toBe("Contacted");
    expect(row[14]).toBe("Prefers morning batch");

    const childRow = memberToSheetRow({
      ...sampleMember,
      interested_class: "yoga-kids",
      registering_for: "My child",
      child_name: "Aarav Patel",
      child_age: 8,
      parent_consent_at: "2026-12-08T04:30:00.000Z",
      email_verified_at: null,
      status: undefined,
      notes: "=formula-notes",
    });
    expect(childRow[5]).toBe("My child");
    expect(childRow[6]).toBe("Aarav Patel");
    expect(childRow[7]).toBe("8");
    expect(childRow[8]).toBe("no");
    expect(childRow[10]).toContain("IST");
    expect(childRow[13]).toBe("New");
    expect(childRow[14]).toBe("'=formula-notes");
  });

  it("differentiates family members sharing an email using composite sheet keys", () => {
    const parentKey = buildMemberSheetKey("family@example.com", "Priya Shah", null);
    const childKey = buildMemberSheetKey("family@example.com", "Priya Shah", "Aarav Shah");
    expect(parentKey).not.toBe(childKey);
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
    expect(sheet?.getRow(2).getCell(4).value).toBe("Yoga for Women");
    expect(sheet?.getRow(2).getCell(9).value).toBe("yes");
    expect(sheet?.getRow(2).getCell(14).value).toBe("Contacted");
    expect(sheet?.getRow(2).getCell(15).value).toBe("Prefers morning batch");
  });

  it("signs a verifiable RS256 Google service account JWT via Web Crypto and exchanges it via fetch", async () => {
    const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", {
      modulusLength: 2048,
      privateKeyEncoding: { type: "pkcs8", format: "pem" },
      publicKeyEncoding: { type: "spki", format: "pem" },
    });

    const escapedPem = privateKey.replace(/\n/g, "\\n");
    const assertion = await createServiceAccountJwtAssertion({
      email: "svc@example.iam.gserviceaccount.com",
      privateKeyPem: escapedPem,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
      nowSeconds: 1_700_000_000,
    });

    const parts = assertion.split(".");
    expect(parts).toHaveLength(3);
    const header = JSON.parse(Buffer.from(parts[0], "base64url").toString("utf-8"));
    const claim = JSON.parse(Buffer.from(parts[1], "base64url").toString("utf-8"));
    expect(header).toEqual({ alg: "RS256", typ: "JWT" });
    expect(claim.iss).toBe("svc@example.iam.gserviceaccount.com");
    expect(claim.scope).toBe("https://www.googleapis.com/auth/spreadsheets");
    expect(claim.exp).toBe(1_700_003_600);

    const verified = crypto.verify(
      "RSA-SHA256",
      Buffer.from(`${parts[0]}.${parts[1]}`),
      publicKey,
      Buffer.from(parts[2], "base64url")
    );
    expect(verified).toBe(true);

    const mockFetch = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
      expect(String(url)).toBe("https://oauth2.googleapis.com/token");
      expect(init?.method).toBe("POST");
      expect(String(init?.body)).toContain("grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer");
      return new Response(JSON.stringify({ access_token: "mock-token" }), { status: 200 });
    });

    const token = await getGoogleServiceAccountToken(
      "svc@example.iam.gserviceaccount.com",
      escapedPem,
      ["https://www.googleapis.com/auth/spreadsheets"],
      mockFetch
    );
    expect(token).toBe("mock-token");
    expect(mockFetch).toHaveBeenCalledTimes(1);
  });
});
