import { formatError } from "@suvivour/core";

export async function main(): Promise<void> {
  // TODO: backtest
}

main().catch((err) => {
  console.error(formatError(err));
  process.exit(1);
});
