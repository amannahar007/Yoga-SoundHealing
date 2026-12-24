import { JWT } from "google-auth-library";
import { fetchWithTimeout } from "@/lib/security/fetch-timeout";
import { resolveClassLabel } from "@content/site";
import { logError, logInfo } from "@/lib/logger";
import { getSupabaseServiceClient } from "@/lib/supabase/service";
import type { EnquiryRow, MemberRow } from "@/lib/supabase/types";

export const SHEET_HEADERS = [
  "Name",
  "Email",
  "Phone",
  "Class",
  "Mode",
  "Registering For",
  "Child Name",
  "Child Age",
  "Verified",
  "Waiver Accepted",
  "Parent Consent",
  "Consent Date",
  "Signup Date",
  "Status",
  "Notes",
] as const;

const LAST_COL = "O";

export function escapeSpreadsheetCell(value: string): string {
  if (/^[=+\-@\t\r]/.test(value)) {
    return `'${value}`;
  }
  return value;
}

export function formatIstTimestamp(iso: string | null | undefined): string {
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

export { resolveClassLabel };

export function buildMemberSheetKey(
  email: string,
  fullName: string,
  childName?: string | null
): string {
  const normEmail = email.trim().toLowerCase();
  const normName = fullName.replace(/^'/, "").trim().toLowerCase();
  const normChild = (childName ?? "").replace(/^'/, "").trim().toLowerCase();
  return `${normEmail}|${normName}|${normChild}`;
}

export function memberToSheetRow(member: MemberRow): string[] {
  return [
    escapeSpreadsheetCell(member.full_name),
    escapeSpreadsheetCell(member.email),
    member.phone,
    escapeSpreadsheetCell(resolveClassLabel(member.interested_class)),
    member.preferred_mode ?? "",
    member.registering_for ?? "Myself",
    member.child_name ? escapeSpreadsheetCell(member.child_name) : "",
    member.child_age != null ? String(member.child_age) : "",
    member.email_verified_at ? "yes" : "no",
    formatIstTimestamp(member.waiver_accepted_at),
    formatIstTimestamp(member.parent_consent_at),
    formatIstTimestamp(member.consent_at),
    formatIstTimestamp(member.created_at),
    member.status ?? "New",
    member.notes ? escapeSpreadsheetCell(member.notes) : "",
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
  const res = await fetchWithTimeout(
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
  const range = encodeURIComponent(`'${tabName}'!A1:${LAST_COL}1`);
  const readRes = await fetchWithTimeout(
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
  const matchesAllHeaders =
    firstRow.length >= SHEET_HEADERS.length &&
    SHEET_HEADERS.every((header, index) => firstRow[index] === header);
  if (matchesAllHeaders) {
    return;
  }

  const writeRes = await fetchWithTimeout(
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

async function findExistingRowMap(
  sheetId: string,
  tabName: string,
  accessToken: string
): Promise<Map<string, number>> {
  const range = encodeURIComponent(`'${tabName}'!A:G`);
  const res = await fetchWithTimeout(
    `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${range}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    }
  );
  if (!res.ok) {
    throw new Error(
      `Sheets row lookup failed: HTTP ${res.status} ${await readErrorSummary(res)}`
    );
  }
  const data = (await res.json()) as { values?: string[][] };
  const map = new Map<string, number>();
  const rows = data.values ?? [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i] ?? [];
    const name = row[0] ?? "";
    const email = row[1] ?? "";
    const childName = row[6] ?? "";
    if (email.trim()) {
      map.set(buildMemberSheetKey(email, name, childName), i + 1);
    }
  }
  return map;
}

async function upsertMemberToSheet(
  member: MemberRow,
  sheetId: string,
  tabName: string,
  accessToken: string,
  rowMap: Map<string, number>
): Promise<void> {
  const rowValues = memberToSheetRow(member);
  const key = buildMemberSheetKey(member.email, member.full_name, member.child_name);
  const existingRow = rowMap.get(key);

  if (existingRow) {
    const range = encodeURIComponent(`'${tabName}'!A${existingRow}:${LAST_COL}${existingRow}`);
    const updateRes = await fetchWithTimeout(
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

  const appendRange = encodeURIComponent(`'${tabName}'!A:${LAST_COL}`);
  const appendRes = await fetchWithTimeout(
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
  let rowMap: Map<string, number>;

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
    rowMap = await withExponentialBackoff(() =>
      findExistingRowMap(config.sheetId, resolvedTab, accessToken)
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
        upsertMemberToSheet(member, config.sheetId, resolvedTab, accessToken, rowMap)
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

export const ENQUIRY_SHEET_HEADERS = [
  "Submitted At (IST)",
  "Kind",
  "Topic",
  "Name",
  "Email",
  "Phone",
  "Mode",
  "Preferred Date / Timing",
  "Locality",
  "Company",
  "Team Size",
  "Status",
  "Notes / Message",
] as const;

export function enquiryToSheetRow(enquiry: EnquiryRow): string[] {
  const combinedNotes = [enquiry.message, enquiry.notes]
    .map((s) => s.trim())
    .filter(Boolean)
    .join(" | ");

  return [
    formatIstTimestamp(enquiry.created_at),
    enquiry.kind,
    escapeSpreadsheetCell(enquiry.target_title || enquiry.target_id || ""),
    escapeSpreadsheetCell(enquiry.full_name),
    escapeSpreadsheetCell(enquiry.email),
    enquiry.phone,
    enquiry.mode ?? "",
    escapeSpreadsheetCell(enquiry.preferred_date_text),
    escapeSpreadsheetCell(enquiry.locality),
    escapeSpreadsheetCell(enquiry.company_name),
    escapeSpreadsheetCell(enquiry.team_size),
    enquiry.status,
    escapeSpreadsheetCell(combinedNotes),
  ];
}

export async function syncEnquiryToGoogleSheet(enquiry: EnquiryRow): Promise<boolean> {
  if (process.env.GOOGLE_SHEETS_SYNC_ENQUIRIES !== "1") {
    return false;
  }

  const config = getSheetsConfig();
  if (!config) {
    return false;
  }

  const tabName = process.env.GOOGLE_SHEETS_ENQUIRIES_TAB_NAME?.trim() || "Enquiries";

  try {
    const accessToken = await getAccessToken(config.email, config.privateKey);
    const metaRes = await fetchWithTimeout(
      `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}?fields=sheets.properties.title`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );
    if (!metaRes.ok) {
      throw new Error(`Sheets metadata error: HTTP ${metaRes.status}`);
    }

    const meta = (await metaRes.json()) as {
      sheets?: Array<{ properties?: { title?: string } }>;
    };
    const existingTabs = (meta.sheets ?? []).map((s) => s.properties?.title?.trim() ?? "");

    if (!existingTabs.includes(tabName)) {
      const addRes = await fetchWithTimeout(
        `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}:batchUpdate`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            requests: [{ addSheet: { properties: { title: tabName } } }],
          }),
          cache: "no-store",
        }
      );
      if (!addRes.ok) {
        throw new Error(`Sheets create tab failed: HTTP ${addRes.status}`);
      }
    }

    const headerRange = encodeURIComponent(`'${tabName}'!A1:M1`);
    const headerReadRes = await fetchWithTimeout(
      `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${headerRange}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
        cache: "no-store",
      }
    );
    const headerData = (headerReadRes.ok ? await headerReadRes.json() : {}) as {
      values?: string[][];
    };
    if ((headerData.values?.[0] ?? []).length < ENQUIRY_SHEET_HEADERS.length) {
      await fetchWithTimeout(
        `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${headerRange}?valueInputOption=RAW`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ values: [[...ENQUIRY_SHEET_HEADERS]] }),
          cache: "no-store",
        }
      );
    }

    const appendRange = encodeURIComponent(`'${tabName}'!A:M`);
    const appendRes = await fetchWithTimeout(
      `https://sheets.googleapis.com/v4/spreadsheets/${config.sheetId}/values/${appendRange}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ values: [enquiryToSheetRow(enquiry)] }),
        cache: "no-store",
      }
    );
    if (!appendRes.ok) {
      throw new Error(`Sheets enquiry append failed: HTTP ${appendRes.status}`);
    }

    return true;
  } catch (err) {
    logError("sheets_sync_enquiry_failed", err, { enquiryId: enquiry.id });
    return false;
  }
}
