// Browser-safe Anchor client for the Suvivour program. Also used by server routes (Blinks).
import { BN, Program } from "@coral-xyz/anchor";
import {
  createAssociatedTokenAccountIdempotentInstruction,
  getAssociatedTokenAddressSync,
  TOKEN_PROGRAM_ID,
} from "@solana/spl-token";
import {
  Connection,
  PublicKey,
  SystemProgram,
  TransactionMessage,
  VersionedTransaction,
  type TransactionInstruction,
} from "@solana/web3.js";
import { suvivourIdl, type BetSide, type Suvivour } from "@suvivour/core/browser";
import { SOLANA_RPC_URL, SUSDC_MINT } from "./env";

export const susdcMint = new PublicKey(SUSDC_MINT);

let cached: { connection: Connection; program: Program<Suvivour> } | undefined;
export function suvivourProgram(connection?: Connection) {
  if (connection)
    return { connection, program: new Program<Suvivour>(suvivourIdl, { connection }) };
  if (!cached) {
    const conn = new Connection(SOLANA_RPC_URL, "confirmed");
    cached = {
      connection: conn,
      program: new Program<Suvivour>(suvivourIdl, { connection: conn }),
    };
  }
  return cached;
}

const programId = new PublicKey(suvivourIdl.address);
const pda = (...seeds: Buffer[]) => PublicKey.findProgramAddressSync(seeds, programId)[0];
export const configPda = () => pda(Buffer.from("config"));
export const feeVaultPda = () => pda(Buffer.from("fees"));
export const vaultPda = (market: PublicKey) => pda(Buffer.from("vault"), market.toBuffer());
export const positionPda = (market: PublicKey, user: PublicKey) =>
  pda(Buffer.from("position"), market.toBuffer(), user.toBuffer());
export const userTokenAddress = (owner: PublicKey) =>
  getAssociatedTokenAddressSync(susdcMint, owner);

const sideArg = (side: BetSide) => (side === "survives" ? { survives: {} } : { dies: {} });

export async function placeBetInstructions(
  program: Program<Suvivour>,
  market: PublicKey,
  user: PublicKey,
  side: BetSide,
  amountUnits: bigint,
): Promise<TransactionInstruction[]> {
  const userToken = userTokenAddress(user);
  const ix = await program.methods
    .placeBet(sideArg(side), new BN(amountUnits.toString()))
    .accountsStrict({
      user,
      config: configPda(),
      market,
      position: positionPda(market, user),
      usdcMint: susdcMint,
      vault: vaultPda(market),
      userToken,
      tokenProgram: TOKEN_PROGRAM_ID,
      systemProgram: SystemProgram.programId,
    })
    .instruction();
  return [ix];
}

export async function claimInstructions(
  program: Program<Suvivour>,
  market: PublicKey,
  user: PublicKey,
): Promise<TransactionInstruction[]> {
  const userToken = userTokenAddress(user);
  const ix = await program.methods
    .claim()
    .accountsStrict({
      user,
      config: configPda(),
      market,
      position: positionPda(market, user),
      usdcMint: susdcMint,
      vault: vaultPda(market),
      feeVault: feeVaultPda(),
      userToken,
      tokenProgram: TOKEN_PROGRAM_ID,
    })
    .instruction();
  return [createAssociatedTokenAccountIdempotentInstruction(user, userToken, user, susdcMint), ix];
}

export async function buildTransaction(
  connection: Connection,
  payer: PublicKey,
  instructions: TransactionInstruction[],
) {
  const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash("confirmed");
  const tx = new VersionedTransaction(
    new TransactionMessage({
      payerKey: payer,
      recentBlockhash: blockhash,
      instructions,
    }).compileToV0Message(),
  );
  return { tx, blockhash, lastValidBlockHeight };
}

/** Poll over HTTP so public devnet RPCs without websockets still confirm. */
export async function confirmSignature(connection: Connection, signature: string, attempts = 40) {
  for (let i = 0; i < attempts; i++) {
    const status = (await connection.getSignatureStatuses([signature])).value[0];
    if (status?.err) throw new Error(`Transaction failed: ${JSON.stringify(status.err)}`);
    if (status?.confirmationStatus === "confirmed" || status?.confirmationStatus === "finalized")
      return;
    await new Promise((r) => setTimeout(r, 1000));
  }
  throw new Error("Confirmation timed out. Check the explorer link.");
}

export type MarketAccount = Awaited<ReturnType<Program<Suvivour>["account"]["market"]["fetch"]>>;
export type PositionAccount = Awaited<
  ReturnType<Program<Suvivour>["account"]["position"]["fetch"]>
>;

export function marketStatus(m: MarketAccount): "open" | "resolved" | "voided" {
  return "resolved" in m.status ? "resolved" : "voided" in m.status ? "voided" : "open";
}
export function marketOutcomeSide(m: MarketAccount): BetSide | null {
  if (!m.outcome) return null;
  return "survives" in m.outcome ? "survives" : "dies";
}
