import {
  createAssociatedTokenAccountIdempotentInstruction,
  createMintToCheckedInstruction,
  getAssociatedTokenAddressSync,
  getMint,
} from "@solana/spl-token";
import {
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  TransactionMessage,
  VersionedTransaction,
  type ParsedInstruction,
} from "@solana/web3.js";
import { NextResponse } from "next/server";
import { confirmSignature } from "@/lib/chain";
import { DEVNET_GENESIS_HASH, SUSDC_MINT } from "@/lib/env";
import { faucetAuthority } from "@/lib/server/signer";

export const runtime = "nodejs";

const AMOUNT = 100n * 1_000_000n; // 100 sUSDC, the per-request maximum
const WINDOW_MS = 24 * 3_600_000;
const GAS_TOP_UP = 0.02 * LAMPORTS_PER_SOL;
const mint = new PublicKey(SUSDC_MINT);

const error = (message: string, status: number) =>
  NextResponse.json({ error: message }, { status });

export async function POST(request: Request) {
  let wallet: PublicKey;
  try {
    const body = (await request.json()) as { wallet?: unknown };
    wallet = new PublicKey(String(body.wallet));
    if (!PublicKey.isOnCurve(wallet.toBytes())) throw new Error();
  } catch {
    return error("Send a valid wallet address.", 400);
  }

  const authority = faucetAuthority();
  if (!authority) return error("Faucet is not configured.", 503);
  const connection = new Connection(
    process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com",
    "confirmed",
  );
  if ((await connection.getGenesisHash()) !== DEVNET_GENESIS_HASH)
    return error("The faucet only runs on Solana devnet.", 403);

  const mintInfo = await getMint(connection, mint, "confirmed");
  if (!mintInfo.mintAuthority?.equals(authority.publicKey))
    return error("Faucet signer is not the sUSDC mint authority.", 503);

  const ata = getAssociatedTokenAddressSync(mint, wallet);
  if (await mintedRecently(connection, ata, authority.publicKey))
    return error("This wallet already got test sUSDC in the last 24 hours.", 429);

  const instructions = [
    createAssociatedTokenAccountIdempotentInstruction(authority.publicKey, ata, wallet, mint),
    createMintToCheckedInstruction(mint, ata, authority.publicKey, AMOUNT, 6),
  ];
  // New devnet wallets cannot pay fees or position rent, so top up a little SOL when empty.
  if ((await connection.getBalance(wallet)) < 0.01 * LAMPORTS_PER_SOL)
    instructions.push(
      SystemProgram.transfer({
        fromPubkey: authority.publicKey,
        toPubkey: wallet,
        lamports: GAS_TOP_UP,
      }),
    );

  const { blockhash } = await connection.getLatestBlockhash("confirmed");
  const tx = new VersionedTransaction(
    new TransactionMessage({
      payerKey: authority.publicKey,
      recentBlockhash: blockhash,
      instructions,
    }).compileToV0Message(),
  );
  tx.sign([authority]);
  try {
    const signature = await connection.sendTransaction(tx, { maxRetries: 3 });
    await confirmSignature(connection, signature);
    return NextResponse.json({ signature, amount: "100" });
  } catch (e) {
    return error(`Mint failed: ${(e as Error).message}`, 502);
  }
}

/** Stateless rate limit: has the authority minted to this token account in the last 24h? */
async function mintedRecently(connection: Connection, ata: PublicKey, authority: PublicKey) {
  const since = (Date.now() - WINDOW_MS) / 1000;
  const sigs = await connection.getSignaturesForAddress(ata, { limit: 25 }, "confirmed");
  const recent = sigs.filter((s) => !s.err && (s.blockTime ?? 0) >= since).map((s) => s.signature);
  if (recent.length === 0) return false;
  const txs = await connection.getParsedTransactions(recent, { maxSupportedTransactionVersion: 0 });
  return txs.some((tx) =>
    tx?.transaction.message.instructions.some((ix) => {
      const parsed = (ix as ParsedInstruction).parsed as
        { type?: string; info?: { mintAuthority?: string } } | undefined;
      return (
        (parsed?.type === "mintToChecked" || parsed?.type === "mintTo") &&
        parsed.info?.mintAuthority === authority.toBase58()
      );
    }),
  );
}
