import { cpSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const cacheSrc = path.resolve(process.cwd(), ".open-next", "cache");
const cacheDest = path.resolve(
  process.cwd(),
  ".open-next",
  "assets",
  "cdn-cgi",
  "_next_cache"
);

if (!existsSync(cacheSrc)) {
  console.error("[cf-deploy] Missing .open-next/cache. Run `npm run cf:build` first.");
  process.exit(1);
}

// Mirror OpenNext's populateStaticAssetsIncrementalCache without spawning local workerd.exe
// (which can be blocked by Windows Application Control policies).
cpSync(cacheSrc, cacheDest, { recursive: true });
console.log("[cf-deploy] Populated .open-next/assets/cdn-cgi/_next_cache");

const result = spawnSync("npx", ["wrangler", "deploy"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: {
    ...process.env,
    OPEN_NEXT_DEPLOY: "true",
  },
});

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}
