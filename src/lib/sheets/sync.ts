import { JWT } from "google-auth-library";
import { logError, logInfo } from "@/lib/logger";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { MemberRow } from "@/lib/supabase/types";

export const SHEET_HEADERS = [
  "Name",
  "Email",
  "Phone",
  "Verified",
  "Consent Date",
  "Signup Date",
] as const;

export function escapeSpreadsheetCell(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function formatIstTimestamp(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);

  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")} ${get("hour")}:${get("minute")}:${get("second")} IST`;
}

export function memberToSheetRow(member: MemberRow): string[] {
  return [
    escapeSpreadsheetCell(member.full_name),
    escapeSpreadsheetCell(member.email),
    member.phone,
    member.email_verified_at ? "yes" : "no",
    formatIstTimestamp(member.consent_at),
    formatIstTimestamp(member.created_at),
  ];
}

function getSheetsConfig() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  const sheetId = process.env.GOOGLE_SHEETS_ID?.trim();
  const tabName = process.env.GOOGLE_SHEETS_TAB_NAME?.trim() || "Members";

  if (!email || !privateKey || !sheetId) {
    return null;
  }

  return { email, privateKey, sheetId, tabName };
}

async function getAccessToken(email: string, privateKey: string): Promise<string> {
  const client = new JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });
  const tokenResponse = await client.authorize();
  if (!tokenResponse.access_token) {
    throw new Error("Google service account returned no access token.");
  }
  return tokenResponse.access_token;
}

async function withExponentialBackoff<T>(
  operation: () => Promise<T>,
  attempts = 3,
  baseDelayMs = 500
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (i < attempts - 1) {
        const delay = baseDelayMs * 3 ** i;
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
}

async function readErrorSummary(res: Response): Promise<string> {
  try {
    const text = await res.text();
    return text.slice(0, 240);
  } catch {
    return "";
  }
}

async function resolveSheetTabName(
  sheetId: string,
  preferredTab: string,
  accessToken: string
): Promise<string> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}?fields=sheets.properties.title`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(
      `Sheets metadata check failed: HTTP ${res.status} ${await readErrorSummary(res)}`
    );
  }
  const data = (await res.json()) as {
    sheets?: Array<{ properties?: { title?: string } }>;
  };
  const titles = (data.sheets ?? [])
    .map((s) => s.properties?.title?.trim())
    .filter((t): t is string => Boolean(t));

  if (titles.length === 0) {
    return preferredTab;
  }
  if (titles.includes(preferredTab)) {
    return preferredTab;
  }
  return titles[0];
}

async function ensureSheetHeader(
  sheetId: string,
  tabName: string,
  accessToken: string
): Promise<void> {
  const range = encodeURIComponent(`'${tabName}'!A1:F1`);
  const readRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
  if (!readRes.ok) {
    throw new Error(
      `Sheets header check failed: HTTP ${readRes.status} ${await readErrorSummary(readRes)}`
    );
  }
  const data = (await readRes.json()) as { values?: string[][] };
  const firstRow = data.values?.[0] ?? [];
  if (firstRow.length >= 6 && firstRow[0] === SHEET_HEADERS[0]) {
    return;
  }

  const writeRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}?valueInputOption=RAW`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [[...SHEET_HEADERS]] }),
      cache: "no-store",
    }
  );
  if (!writeRes.ok) {
    throw new Error(
      `Sheets header write failed: HTTP ${writeRes.status} ${await readErrorSummary(writeRes)}`
    );
  }
}

async function findExistingEmailRowMap(
  sheetId: string,
  tabName: string,
  accessToken: string
): Promise<Map<string, number>> {
  const range = encodeURIComponent(`'${tabName}'!B:B`);
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(
      `Sheets email lookup failed: HTTP ${res.status} ${await readErrorSummary(res)}`
    );
  }
  const data = (await res.json()) as { values?: string[][] };
  const map = new Map<string, number>();
  const rows = data.values ?? [];
  for (let i = 1; i < rows.length; i++) {
    const cell = rows[i]?.[0]?.trim().toLowerCase();
    if (cell) {
      map.set(cell, i + 1); // 1-based sheet row number
    }
  }
  return map;
}

async function upsertMemberToSheet(
  member: MemberRow,
  sheetId: string,
  tabName: string,
  accessToken: string,
  emailToRow: Map<string, number>
): Promise<void> {
  const rowValues = memberToSheetRow(member);
  const existingRow = emailToRow.get(member.email.trim().toLowerCase());

  if (existingRow) {
    const range = encodeURIComponent(`'${tabName}'!A${existingRow}:F${existingRow}`);
    const updateRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}?valueInputOption=RAW`,
      {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values: [rowValues] }),
        cache: "no-store",
      }
    );
    if (!updateRes.ok) {
      throw new Error(
        `Sheets row update failed: HTTP ${updateRes.status} ${await readErrorSummary(updateRes)}`
      );
    }
    return;
  }

  const appendRange = encodeURIComponent(`'${tabName}'!A:F`);
  const appendRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${appendRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ values: [rowValues] }),
      cache: "no-store",
    }
  );
  if (!appendRes.ok) {
    throw new Error(
      `Sheets append failed: HTTP ${appendRes.status} ${await readErrorSummary(appendRes)}`
    );
  }
}

export async function syncUnsyncedMembers(limit = 50): Promise<{
  configured: boolean;
  processed: number;
  synced: number;
  failed: number;
}> {
  const config = getSheetsConfig();
  if (!config) {
    return { configured: false, processed: 0, synced: 0, failed: 0 };
  }

  const service = getSupabaseServiceClient();
  const { data: rows, error } = await service
    .from("members")
    .select("*")
    .is("sheet_synced_at", null)
    .order("created_at", { ascending: true })
    .limit(limit);

  if (error) {
    logError("sheets_sync_query_failed", error);
    return { configured: true, processed: 0, synced: 0, failed: 0 };
  }

  const pending = (rows ?? []) as MemberRow[];
  if (pending.length === 0) {
    return { configured: true, processed: 0, synced: 0, failed: 0 };
  }

  let accessToken: string;
  let resolvedTab: string;
  let emailToRow: Map<string, number>;

  try {
    accessToken = await withExponentialBackoff(() =>
      getAccessToken(config.email, config.privateKey)
    );
    resolvedTab = await withExponentialBackoff(() =>
      resolveSheetTabName(config.sheetId, config.tabName, accessToken)
    );
    await withExponentialBackoff(() =>
      ensureSheetHeader(config.sheetId, resolvedTab, accessToken)
    );
    emailToRow = await withExponentialBackoff(() =>
      findExistingEmailRowMap(config.sheetId, resolvedTab, accessToken)
    );
  } catch (setupErr) {
    logError("sheets_sync_setup_failed", setupErr, { pendingCount: pending.length });
    for (const member of pending) {
      await service
        .from("members")
        .update({ sheet_sync_attempts: member.sheet_sync_attempts + 1 })
        .eq("id", member.id);
    }
    return {
      configured: true,
      processed: pending.length,
      synced: 0,
      failed: pending.length,
    };
  }

  let synced = 0;
  let failed = 0;

  for (const member of pending) {
    try {
      await withExponentialBackoff(() =>
        upsertMemberToSheet(member, config.sheetId, resolvedTab, accessToken, emailToRow)
      );

      await service
        .from("members")
        .update({
          sheet_synced_at: new Date().toISOString(),
          sheet_sync_attempts: member.sheet_sync_attempts + 1,
        })
        .eq("id", member.id);

      synced += 1;
    } catch (err) {
      failed += 1;
      await service
        .from("members")
        .update({
          sheet_sync_attempts: member.sheet_sync_attempts + 1,
        })
        .eq("id", member.id);

      logError("sheets_sync_member_failed", err, {
        memberId: member.id,
        attempt: member.sheet_sync_attempts + 1,
      });
    }
  }

  logInfo("sheets_sync_completed", {
    processed: pending.length,
    synced,
    failed,
  });

  return { configured: true, processed: pending.length, synced, failed };
}
