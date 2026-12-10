import { execFileSync, spawn } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

async function waitForHealth(url: string, timeoutMs = 15000): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status === 200) return;
    } catch {
      // Wait for boot
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

function findChromePath(): string {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ].filter(Boolean) as string[];

  for (const candidate of candidates) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error("Could not locate Chrome or Edge executable for Lighthouse.");
}

async function main() {
  const targetUrl = process.env.LIGHTHOUSE_URL?.trim() || "http://127.0.0.1:3105";
  const shouldStartLocal = !process.env.LIGHTHOUSE_URL;
  let child: ReturnType<typeof spawn> | null = null;

  if (shouldStartLocal) {
    const nextBin = require.resolve("next/dist/bin/next");
    child = spawn(process.execPath, [nextBin, "start", "-H", "127.0.0.1", "-p", "3105"], {
      stdio: ["ignore", "pipe", "pipe"],
    });
  }

  try {
    if (shouldStartLocal) {
      await waitForHealth(`${targetUrl}/api/health`);
      await fetch(targetUrl).catch(() => {});
    }

    const chromePath = findChromePath();
    const outFile = "lighthouse-report-mobile.json";
    const outPath = path.resolve(process.cwd(), outFile);
    const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";

    execFileSync(
      npxCmd,
      [
        "--yes",
        "lighthouse",
        targetUrl,
        "--output=json",
        `--output-path=${outFile}`,
        "--form-factor=mobile",
        "--only-categories=performance,accessibility,best-practices,seo",
        '--chrome-flags="--headless=new --no-sandbox"',
        "--quiet",
      ],
      {
        stdio: "inherit",
        shell: process.platform === "win32",
        env: {
          ...process.env,
          CHROME_PATH: chromePath,
        },
      }
    );

    const report = JSON.parse(readFileSync(outPath, "utf8")) as {
      categories: Record<string, { title: string; score: number | null; auditRefs: Array<{ id: string; weight: number }> }>;
      audits: Record<string, { title: string; score: number | null; displayValue?: string }>;
    };

    console.log("\n=== Lighthouse Mobile Scores ===");
    let allAbove90 = true;
    for (const key of ["performance", "accessibility", "best-practices", "seo"]) {
      const cat = report.categories[key];
      const pct = Math.round((cat?.score ?? 0) * 100);
      console.log(`${cat?.title ?? key}: ${pct}/100`);
      if (pct < 90) {
        allAbove90 = false;
        for (const ref of cat?.auditRefs ?? []) {
          const audit = report.audits[ref.id];
          if (audit && audit.score !== null && audit.score < 0.9 && ref.weight > 0) {
            console.log(`  - [audit] ${ref.id}: ${audit.title} (score=${audit.score}, ${audit.displayValue ?? ""})`);
          }
        }
      }
    }

    if (!allAbove90) {
      process.exitCode = 1;
    }
  } finally {
    if (child) {
      child.kill();
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
