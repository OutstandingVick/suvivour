import "dotenv/config";
import { parseArgs } from "node:util";
import { formatError } from "@suvivour/core";
import { agentOnce } from "./agent";
import { dailyBudget } from "./daily-budget";
import { runOnce } from "./ingestor";
import { resolverOnce } from "./resolver";
import { scoreTrackedPools } from "./scorer";
import { runLoop } from "./worker-loop";

const { values } = parseArgs({ options: { "include-7d": { type: "boolean" } } });
const minute = 60_000;
let ingestPausedUntil = 0;
const attempt = async (name: string, operation: () => Promise<unknown>) => {
  try {
    await operation();
  } catch (error) {
    process.exitCode = 1;
    console.error(`${name}: ${formatError(error)}`);
  }
};

await Promise.all([
  runLoop(
    async () => {
      if (Date.now() >= ingestPausedUntil) {
        await attempt("ingest", async () => {
          const { dailyCounter, errors } = await runOnce();
          if (errors) process.exitCode = 1;
          if (dailyCounter.calls >= dailyBudget) {
            ingestPausedUntil = Date.parse(`${dailyCounter.utc_day}T00:00:00Z`) + 86_400_000;
            console.log(`Ingestion paused until ${new Date(ingestPausedUntil).toISOString()}`);
          }
        });
      }
      await attempt("score", scoreTrackedPools);
      await attempt("agent", () =>
        agentOnce(values["include-7d"] ? ["1h", "24h", "7d"] : ["1h", "24h"]),
      );
    },
    15 * minute,
    true,
  ),
  runLoop(resolverOnce, 2 * minute, true),
]);
