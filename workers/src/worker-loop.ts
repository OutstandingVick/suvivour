import { formatError } from "@suvivour/core";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

export function isEntryPoint(url: string): boolean {
  return Boolean(process.argv[1] && resolve(process.argv[1]) === fileURLToPath(url));
}

export async function runLoop(work: () => Promise<unknown>, intervalMs: number, loop: boolean) {
  do {
    try {
      await work();
    } catch (error) {
      console.error(formatError(error));
      process.exitCode = 1;
    }
    if (loop) await new Promise((done) => setTimeout(done, intervalMs));
  } while (loop);
}
