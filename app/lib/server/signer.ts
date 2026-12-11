import "server-only";
import { Keypair } from "@solana/web3.js";
import { readFileSync } from "node:fs";

/** Mint authority for the devnet sUSDC faucet: inline JSON (Vercel) or a local file path. */
export function faucetAuthority(): Keypair | null {
  const inline = process.env.FAUCET_MINT_AUTHORITY_KEYPAIR;
  const path = process.env.FAUCET_MINT_AUTHORITY_KEYPAIR_PATH;
  const json = inline || (path ? readFileSync(path, "utf8") : null);
  if (!json) return null;
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(json) as number[]));
}
