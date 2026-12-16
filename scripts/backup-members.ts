import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { config as loadDotenv } from "dotenv";
import { buildMembersWorkbookBuffer } from "../src/lib/sheets/excel-export";
import { getSupabaseServiceClient } from "../src/lib/supabase/service";
import type { MemberRow } from "../src/lib/supabase/types";

for (const envFile of [".env.local", ".env"]) {
  const fullPath = path.resolve(process.cwd(), envFile);
  if (existsSync(fullPath)) {
    loadDotenv({ path: fullPath });
  }
}

async function main() {
  const service = getSupabaseServiceClient();
  const { data, error } = await service
    .from("members")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`Backup query failed: ${error.message}`);
  }

  const rows = (data ?? []) as MemberRow[];
  const outDir = path.resolve(process.cwd(), "backups");
  mkdirSync(outDir, { recursive: true });

  const stamp = new Date().toISOString().slice(0, 10);
  const jsonPath = path.join(outDir, `members-${stamp}.json`);
  const xlsxPath = path.join(outDir, `members-${stamp}.xlsx`);

  writeFileSync(jsonPath, JSON.stringify(rows, null, 2), "utf8");
  const xlsxBuffer = await buildMembersWorkbookBuffer(rows);
  writeFileSync(xlsxPath, xlsxBuffer);

  console.log(`Exported ${rows.length} member row(s) to backups/members-${stamp}.{json,xlsx}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : "Backup failed");
  process.exit(1);
});
