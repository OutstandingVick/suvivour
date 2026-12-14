import anchor from "@coral-xyz/anchor";

// Anchor ships CommonJS; Node's ESM loader can't always see its named exports, so read them off the default.
const { BN, Program, utils } = anchor;
import { getAssociatedTokenAddressSync, TOKEN_PROGRAM_ID } from "@solana/spl-token";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  TransactionMessage,
  VersionedTransaction,
  type TransactionInstruction,
} from "@solana/web3.js";
import { suvivourIdl, type Suvivour } from "@suvivour/core";
import { readFileSync } from "node:fs";

export const programIds = {
  tokenProgram: TOKEN_PROGRAM_ID,
  systemProgram: SystemProgram.programId,
};
export const bn = (n: number | bigint | string) => new BN(n.toString());
export const devnetMint = new PublicKey("FUQHPLWqCnRvTM7grYDeFachxBDszUTqx2sMRRBgtofZ");

export async function marketChain() {
  const connection = new Connection(
    process.env.SOLANA_RPC_URL || "https://api.devnet.solana.com",
    "confirmed",
  );
  if ((await connection.getGenesisHash()) !== "EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG")
    throw new Error("Market workers require Solana devnet");
  const program = new Program<Suvivour>(suvivourIdl, { connection });
  const pda = (...seeds: Buffer[]) => PublicKey.findProgramAddressSync(seeds, program.programId)[0];
  const config = pda(Buffer.from("config"));
  const market = (pool: PublicKey, nonce: string | number) =>
    pda(Buffer.from("market"), pool.toBuffer(), bn(nonce).toArrayLike(Buffer, "le", 8));
  const vault = (address: PublicKey) => pda(Buffer.from("vault"), address.toBuffer());
  const position = (address: PublicKey, user: PublicKey) =>
    pda(Buffer.from("position"), address.toBuffer(), user.toBuffer());
  const userToken = (owner: PublicKey) => getAssociatedTokenAddressSync(devnetMint, owner);
  return { connection, program, config, market, vault, position, userToken };
}
export type MarketChain = Awaited<ReturnType<typeof marketChain>>;

export function roleSigner(role: "AGENT" | "RESOLVER"): Keypair {
  // Hosted runs pass the secret-key JSON array directly; local runs point at a file.
  const inline = process.env[`${role}_KEYPAIR`];
  const path = process.env[`${role}_KEYPAIR_PATH`];
  if (!inline && !path) throw new Error(`${role}_KEYPAIR or ${role}_KEYPAIR_PATH is required`);
  const raw = inline ?? readFileSync(path!, "utf8");
  return Keypair.fromSecretKey(Uint8Array.from(JSON.parse(raw)));
}

export async function sendMarketTransaction(
  chain: MarketChain,
  signer: Keypair,
  instructions: TransactionInstruction[],
  beforeSend: (signature: string) => Promise<void>,
) {
  const { connection } = chain;
  const block = await connection.getLatestBlockhash();
  const tx = new VersionedTransaction(
    new TransactionMessage({
      payerKey: signer.publicKey,
      recentBlockhash: block.blockhash,
      instructions,
    }).compileToV0Message(),
  );
  const simulation = (await connection.simulateTransaction(tx, { sigVerify: false })).value;
  if (simulation.err)
    throw new Error(`Devnet simulation failed: ${JSON.stringify(simulation.err)}`);
  tx.sign([signer]);
  const signature = utils.bytes.bs58.encode(tx.signatures[0]!);
  await beforeSend(signature);
  await connection.sendTransaction(tx, { maxRetries: 3 });
  // Poll HTTP so public nodes without subscriptions can still confirm writes.
  for (let attempt = 0; attempt < 30; attempt++) {
    const status = (await connection.getSignatureStatuses([signature])).value[0];
    if (status?.err) throw new Error(`Devnet transaction failed: ${JSON.stringify(status.err)}`);
    if (status?.confirmationStatus === "confirmed" || status?.confirmationStatus === "finalized")
      return signature;
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  throw new Error(
    `Confirmation unknown for ${signature}. The next cycle will reconcile on-chain state.`,
  );
}

export async function marketSignature(
  chain: MarketChain,
  market: PublicKey,
  instruction: "createMarket" | "resolve" | "voidMarket",
  hint?: string | null,
): Promise<string> {
  const idlName = { createMarket: "create_market", resolve: "resolve", voidMarket: "void_market" }[
    instruction
  ];
  const entry = suvivourIdl.instructions.find(
    (ix) => String(ix.name) === idlName || ix.name === instruction,
  );
  if (!entry) throw new Error(`Missing IDL instruction ${instruction}`);
  const discriminator = Buffer.from(entry.discriminator);
  const matches = async (signature: string) => {
    const tx = await chain.connection.getTransaction(signature, {
      commitment: "confirmed",
      maxSupportedTransactionVersion: 0,
    });
    if (!tx?.meta || tx.meta.err) return false;
    const message = tx.transaction.message;
    const keys = message.getAccountKeys({ accountKeysFromLookups: tx.meta.loadedAddresses });
    return message.compiledInstructions.some(
      (ix) =>
        keys.get(ix.programIdIndex)?.equals(chain.program.programId) &&
        Buffer.from(ix.data.subarray(0, 8)).equals(discriminator) &&
        ix.accountKeyIndexes.some((index) => keys.get(index)?.equals(market)),
    );
  };
  if (hint && (await matches(hint))) return hint;
  let before: string | undefined;
  for (;;) {
    const signatures = await chain.connection.getSignaturesForAddress(
      market,
      { before, limit: 30 },
      "confirmed",
    );
    for (const row of signatures)
      if (!row.err && row.signature !== hint && (await matches(row.signature)))
        return row.signature;
    if (signatures.length < 30) break;
    before = signatures.at(-1)?.signature;
  }
  throw new Error(`Cannot find confirmed ${instruction} transaction for ${market.toBase58()}`);
}
