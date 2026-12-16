import { formatError } from "@suvivour/core";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function isEntryPoint(url: string): boolean {
  return Boolean(process.argv[1] && resolve(process.argv[1]) === fileURLToPath(url));
}

/** Delay before the next run so runs start every `intervalMs`; a run longer than that starts the next at once. */
export function nextDelay(startedAt: number, finishedAt: number, intervalMs: number) {
  return Math.max(0, intervalMs - (finishedAt - startedAt));
}

export async function runLoop(work: () => Promise<unknown>, intervalMs: number, loop: boolean) {
  do {
    const startedAt = Date.now();
    try {
      await work();
    } catch (error) {
      console.error(formatError(error));
      process.exitCode = 1;
    }
    if (loop)
      await new Promise((done) => setTimeout(done, nextDelay(startedAt, Date.now(), intervalMs)));
  } while (loop);
}
