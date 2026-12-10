import { formatError } from "@suvivour/core";

export async function main(): Promise<void> {
  // TODO: scorer
}

main().catch((err) => {
  console.error(formatError(err));
  process.exit(1);
});
