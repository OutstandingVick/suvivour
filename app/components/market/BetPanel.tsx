"use client";

import { g } from "@/components/icons";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { PublicKey } from "@solana/web3.js";
import { estimatePayout, toUnits, type BetSide } from "@suvivour/core/browser";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { placeBetInstructions, suvivourProgram, userTokenAddress } from "@/lib/chain";
import { susdc } from "@/lib/format";
import { HedgeHelper } from "./HedgeHelper";
import { TxStatus } from "./TxStatus";
import { useSendInstructions } from "./useSendInstructions";

export function BetPanel({
  marketPubkey,
  totalSurvives,
  totalDies,
  feeBps,
  open,
}: {
  marketPubkey: string;
  totalSurvives: string;
  totalDies: string;
  feeBps: number;
  open: boolean;
}) {
  const router = useRouter();
  const { connection } = useConnection();
  const { publicKey } = useWallet();
  const { setVisible } = useWalletModal();
  const { state, send } = useSendInstructions();
  const [side, setSide] = useState<BetSide>("survives");
  const [amount, setAmount] = useState("1");
  const [balance, setBalance] = useState<bigint | null>(null);

  const pools = { survives: BigInt(totalSurvives), dies: BigInt(totalDies) };
  const units = toUnits(amount);
  const estimate = units && units > 0n ? estimatePayout(pools, side, units, feeBps) : null;

  useEffect(() => {
    if (!publicKey) return setBalance(null);
    let live = true;
    connection
      .getTokenAccountBalance(userTokenAddress(publicKey), "confirmed")
      .then((b) => live && setBalance(BigInt(b.value.amount)))
      .catch(() => live && setBalance(0n));
    return () => {
      live = false;
    };
  }, [connection, publicKey, state.kind]);

  async function placeBet() {
    if (!publicKey || !units) return;
    const signature = await send(() =>
      placeBetInstructions(
        suvivourProgram(connection).program,
        new PublicKey(marketPubkey),
        publicKey,
        side,
        units,
      ),
    );
    if (signature) router.refresh();
  }

  const tooMuch = balance !== null && units !== null && units > balance;
  const disabled = !open || !units || units <= 0n || tooMuch || state.kind === "pending";

  return (
    <section aria-labelledby="bet-title" className="rounded-3xl bg-surface p-5 sm:p-6">
      <h2 id="bet-title" className="text-sm font-semibold text-text">
        Place a bet
      </h2>
      {!open && <p className="mt-2 text-sm text-muted">Betting is closed for this market.</p>}

      <div
        role="radiogroup"
        aria-label="Side"
        className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-bg p-1"
      >
        {(["survives", "dies"] as const).map((s) => {
          const active = side === s;
          const base = "rounded-full px-3 py-2.5 text-sm font-semibold transition";
          const style =
            s === "survives"
              ? active
                ? "bg-survives text-on-lime shadow"
                : "text-survives/80 hover:text-survives-text"
              : active
                ? "bg-dies text-[var(--lavender)] shadow"
                : "text-dies-text/80 hover:text-dies-text";
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setSide(s)}
              className={`${base} ${style}`}
            >
              {g(s === "survives" ? "▲ SURVIVES" : "▼ DIES")}
            </button>
          );
        })}
      </div>

      <label htmlFor="bet-amount" className="mt-5 block text-xs text-muted">
        Amount (sUSDC)
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id="bet-amount"
          inputMode="decimal"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="num w-full rounded-2xl border border-transparent bg-bg px-4 py-3 text-2xl text-text focus:border-info focus:outline-none"
          aria-invalid={units === null || tooMuch}
        />
        {[1, 5, 25].map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => setAmount(String(v))}
            className="num rounded-2xl bg-bg px-3.5 text-sm text-muted transition hover:bg-surface-2 hover:text-text"
            aria-label={`Set amount to ${v} sUSDC`}
          >
            {v}
          </button>
        ))}
      </div>
      <div className="num mt-1 flex justify-between text-xs text-muted">
        <span>
          {units === null ? "Enter up to 6 decimals." : tooMuch ? "More than your balance." : " "}
        </span>
        {balance !== null && <span>Balance {susdc(balance)}</span>}
      </div>

      <dl className="num mt-5 space-y-2 rounded-2xl bg-bg p-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Payout if right</dt>
          <dd className="text-text">{estimate ? susdc(estimate.net) : "—"}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted">Profit</dt>
          <dd className={side === "survives" ? "text-survives-text" : "text-dies-text"}>
            {estimate ? `+${susdc(estimate.profit)}` : "—"}
          </dd>
        </div>
        <div className="flex justify-between text-xs">
          <dt className="text-muted">Fee on profit</dt>
          <dd className="text-muted">{(feeBps / 100).toFixed(2)}%</dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-muted">
        Parimutuel: payouts shift as others bet. Estimate assumes no further bets.
      </p>

      {publicKey ? (
        <button
          type="button"
          onClick={placeBet}
          disabled={disabled}
          className="mt-5 w-full rounded-full bg-survives px-4 py-3.5 font-semibold text-on-lime transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Place bet · {g(side === "survives" ? "▲ SURVIVES" : "▼ DIES")}
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setVisible(true)}
          className="mt-5 w-full rounded-full bg-survives px-4 py-3.5 font-semibold text-on-lime transition hover:opacity-90"
        >
          Connect wallet to bet
        </button>
      )}
      <div className="mt-3">
        <TxStatus state={state} success="Bet placed." />
      </div>

      {open && (
        <HedgeHelper
          pools={pools}
          feeBps={feeBps}
          onUse={(value) => {
            setSide("dies");
            setAmount(value);
          }}
        />
      )}
    </section>
  );
}
