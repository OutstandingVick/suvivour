import { formatError } from "@suvivour/core";

export async function main(): Promise<void> {
  // TODO: resolver
}

main().catch((err) => {
  console.error(formatError(err));
  process.exit(1);
});
