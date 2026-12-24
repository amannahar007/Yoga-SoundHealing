// Cloudflare Worker entrypoint wrapping OpenNext's generated worker.
// Keeps fetch() and Durable Object exports intact while adding scheduled()
// to run the existing /api/cron/sync-sheets logic internally every 5 minutes.
import openNextWorker from "../.open-next/worker.js";
import { scheduleSheetsSync } from "../src/lib/cloudflare/scheduled-sync.ts";

export {
  DOQueueHandler,
  DOShardedTagCache,
  BucketCachePurge,
} from "../.open-next/worker.js";

const worker = {
  async fetch(request, env, ctx) {
    return openNextWorker.fetch(request, env, ctx);
  },

  async scheduled(controller, env, ctx) {
    await scheduleSheetsSync(openNextWorker.fetch, controller, env, ctx);
  },
};

export default worker;
