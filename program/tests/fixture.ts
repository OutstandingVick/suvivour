import { BN, Program } from "@coral-xyz/anchor";
import { readFileSync } from "node:fs";
import {
  ACCOUNT_SIZE,
  AccountLayout,
  MINT_SIZE,
  TOKEN_PROGRAM_ID,
  createInitializeAccount3Instruction,
  createInitializeMint2Instruction,
  createMintToInstruction,
} from "@solana/spl-token";
import {
  Connection,
  Keypair,
  PublicKey,
  SystemProgram,
  Transaction,
  TransactionInstruction,
} from "@solana/web3.js";
import { FailedTransactionMetadata, LiteSVM } from "litesvm";
import type { Suvivour } from "../target/types/suvivour";

const idl: Suvivour = JSON.parse(readFileSync("target/idl/suvivour.json", "utf8"));
export const survives = { survives: {} };
export const dies = { dies: {} };
type Side = typeof survives | typeof dies;
export const snapshotHash = Array.from({ length: 32 }, (_, i) => i + 1);
type Actor = { signer: Keypair; token: PublicKey };
const bn = (n: number | bigint) => new BN(n.toString());

export class Fixture {
  readonly svm = new LiteSVM();
  readonly program = new Program<Suvivour>(idl, {
    connection: new Connection("http://127.0.0.1:8899"),
  });
  readonly admin = Keypair.generate();
  readonly resolver = Keypair.generate();
  readonly mint = Keypair.generate();
  readonly config = this.pda(Buffer.from("config"));
  readonly feeVault = this.pda(Buffer.from("fees"));
  readonly programData: PublicKey;
  readonly agent: Actor;
  readonly alice: Actor;
  readonly bob: Actor;
  readonly carol: Actor;
  readonly pool = Keypair.generate().publicKey;
  readonly nonce = bn(42);
  readonly market = this.pda(
    Buffer.from("market"),
    this.pool.toBuffer(),
    this.nonce.toArrayLike(Buffer, "le", 8),
  );
  readonly vault = this.pda(Buffer.from("vault"), this.market.toBuffer());
  readonly now = 1_800_000_000n;
  readonly expiry = this.now + 300n;
  readonly programs = { systemProgram: SystemProgram.programId, tokenProgram: TOKEN_PROGRAM_ID };
  get usdcMint() {
    return this.mint.publicKey;
  }

  constructor() {
    this.svm.addProgramFromFile(this.program.programId, "target/deploy/suvivour.so");
    const executable = this.svm.getAccount(this.program.programId)!;
    this.programData = new PublicKey(executable.data.subarray(4, 36));
    const data = this.svm.getAccount(this.programData)!;
    // Model the upgrade authority of the loaded fixture executable.
    const bytes = Buffer.from(data.data);
    bytes[12] = 1;
    this.admin.publicKey.toBuffer().copy(bytes, 13);
    this.svm.setAccount(this.programData, { ...data, data: bytes });
    this.svm.airdrop(this.admin.publicKey, 10_000_000_000n);
    this.svm.airdrop(this.resolver.publicKey, 1_000_000_000n);
    this.warp(this.now);
    this.send(
      [
        this.allocate(this.mint, MINT_SIZE),
        createInitializeMint2Instruction(this.usdcMint, 6, this.admin.publicKey, null),
      ],
      this.admin,
      this.mint,
    );
    this.agent = this.actor();
    this.alice = this.actor();
    this.bob = this.actor();
    this.carol = this.actor();
  }
  allocate(account: Keypair, space: number) {
    return SystemProgram.createAccount({
      fromPubkey: this.admin.publicKey,
      newAccountPubkey: account.publicKey,
      lamports: Number(this.svm.minimumBalanceForRentExemption(BigInt(space))),
      space,
      programId: TOKEN_PROGRAM_ID,
    });
  }
  pda(...seeds: Buffer[]) {
    return PublicKey.findProgramAddressSync(seeds, this.program.programId)[0];
  }
  position(user: Actor) {
    return this.pda(
      Buffer.from("position"),
      this.market.toBuffer(),
      user.signer.publicKey.toBuffer(),
    );
  }
  warp(unixTimestamp: bigint) {
    const clock = this.svm.getClock();
    clock.unixTimestamp = unixTimestamp;
    this.svm.setClock(clock);
  }
  send(instructions: TransactionInstruction[], signer: Keypair, ...extra: Keypair[]) {
    this.svm.expireBlockhash();
    const tx = new Transaction({
      feePayer: signer.publicKey,
      recentBlockhash: this.svm.latestBlockhash(),
    }).add(...instructions);
    tx.sign(signer, ...extra);
    const result = this.svm.sendTransaction(tx);
    if (result instanceof FailedTransactionMetadata)
      throw new Error(result.meta().logs().join("\n"));
    return result;
  }
  actor(signer = Keypair.generate()): Actor {
    const token = Keypair.generate();
    this.svm.airdrop(signer.publicKey, 1_000_000_000n);
    this.send(
      [
        this.allocate(token, ACCOUNT_SIZE),
        createInitializeAccount3Instruction(token.publicKey, this.usdcMint, signer.publicKey),
        createMintToInstruction(this.usdcMint, token.publicKey, this.admin.publicKey, 1000),
      ],
      this.admin,
      token,
    );
    return { signer, token: token.publicKey };
  }
  async initialize(feeBps = 0, signer = this.admin) {
    const ix = await this.program.methods
      .initializeConfig(
        this.resolver.publicKey,
        this.agent.signer.publicKey,
        this.usdcMint,
        bn(100),
        feeBps,
      )
      .accountsStrict({
        admin: signer.publicKey,
        program: this.program.programId,
        programData: this.programData,
        config: this.config,
        mint: this.usdcMint,
        feeVault: this.feeVault,
        ...this.programs,
      })
      .instruction();
    return this.send([ix], signer);
  }
  async create(creator = this.admin, expiry = this.expiry) {
    const ix = await this.program.methods
      .createMarket(this.pool, this.nonce, bn(5000), bn(expiry))
      .accountsStrict({
        creator: creator.publicKey,
        config: this.config,
        usdcMint: this.usdcMint,
        market: this.market,
        vault: this.vault,
        ...this.programs,
      })
      .instruction();
    return this.send([ix], creator);
  }
  async bet(user: Actor, side: Side, amount: number, vault = this.vault) {
    const ix = await this.program.methods
      .placeBet(side, bn(amount))
      .accountsStrict({
        user: user.signer.publicKey,
        config: this.config,
        market: this.market,
        position: this.position(user),
        usdcMint: this.usdcMint,
        vault,
        userToken: user.token,
        ...this.programs,
      })
      .instruction();
    return this.send([ix], user.signer);
  }
  async resolve(
    side: Side = survives,
    liquidity = 5000,
    signer = this.resolver,
    hash = snapshotHash,
  ) {
    const ix = await this.program.methods
      .resolve(side, bn(liquidity), hash)
      .accountsStrict({
        resolver: signer.publicKey,
        config: this.config,
        market: this.market,
      })
      .instruction();
    return this.send([ix], signer);
  }
  async claim(user: Actor) {
    const ix = await this.program.methods
      .claim()
      .accountsStrict({
        user: user.signer.publicKey,
        config: this.config,
        market: this.market,
        position: this.position(user),
        usdcMint: this.usdcMint,
        vault: this.vault,
        feeVault: this.feeVault,
        userToken: user.token,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .instruction();
    return this.send([ix], user.signer);
  }
  async void(signer = this.admin) {
    const ix = await this.program.methods
      .voidMarket()
      .accountsStrict({
        authority: signer.publicKey,
        config: this.config,
        market: this.market,
      })
      .instruction();
    return this.send([ix], signer);
  }
  async pause(paused: boolean, signer = this.admin) {
    const ix = await this.program.methods
      .setPaused(paused)
      .accountsStrict({
        admin: signer.publicKey,
        config: this.config,
      })
      .instruction();
    return this.send([ix], signer);
  }
  async withdrawFees(amount: number, destination: Actor) {
    const ix = await this.program.methods
      .withdrawFees(bn(amount))
      .accountsStrict({
        admin: destination.signer.publicKey,
        config: this.config,
        usdcMint: this.usdcMint,
        feeVault: this.feeVault,
        destination: destination.token,
        tokenProgram: TOKEN_PROGRAM_ID,
      })
      .instruction();
    return this.send([ix], destination.signer);
  }
  balance(token: PublicKey) {
    return AccountLayout.decode(Buffer.from(this.svm.getAccount(token)!.data)).amount;
  }
  marketState() {
    return this.program.coder.accounts.decode(
      "market",
      Buffer.from(this.svm.getAccount(this.market)!.data),
    );
  }
}
