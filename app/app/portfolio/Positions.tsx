"use client";

import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { PublicKey } from "@solana/web3.js";
import { settledPayout } from "@suvivour/core/browser";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ClaimButton } from "@/components/ClaimButton";
import { SideTag } from "@/components/Odds";
import { EmptyState, ErrorState, Skeleton } from "@/components/States";
import {
  configPda,
  marketOutcomeSide,
  marketStatus,
  positionPda,
  suvivourProgram,
  type MarketAccount,
  type PositionAccount,
} from "@/lib/chain";
import { horizonLabel, susdc, usd } from "@/lib/format";

interface MarketInfo {
  market_pubkey: string;
  pool_name: string | null;
  horizon: string;
  threshold_usd: number;
}
interface Row {
  info: MarketInfo;
  market: MarketAccount;
  position: PositionAccount;
  payout: bigint;
  status: "open" | "resolved" | "voided";
}

export function Positions({ viewAddress }: { viewAddress?: string }) {
  const { connection } = useConnection();
  const { publicKey: connected } = useWallet();
  const { setVisible } = useWalletModal();
  const viewKey = useMemo(() => (viewAddress ? safeKey(viewAddress) : null), [viewAddress]);
  const viewing = connected ? null : viewKey;
  const publicKey = connected ?? viewing;
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!publicKey) return;
    setError(null);
    try {
      const res = await fetch("/api/markets");
      if (!res.ok) throw new Error(`Markets API ${res.status}`);
      const infos = ((await res.json()) as MarketInfo[]).filter((m) => m.market_pubkey);
      const { program } = suvivourProgram(connection);
      const keys = infos.map((m) => new PublicKey(m.market_pubkey));
      const [positions, markets, config] = await Promise.all([
        program.account.position.fetchMultiple(
          keys.map((k) => positionPda(k, publicKey)),
          "confirmed",
        ),
        program.account.market.fetchMultiple(keys, "confirmed"),
        program.account.config.fetch(configPda(), "confirmed"),
      ]);
      const out: Row[] = [];
      infos.forEach((info, i) => {
        const position = positions[i] as PositionAccount | null;
        const market = markets[i] as MarketAccount | null;
        if (!position || !market) return;
        const status = marketStatus(market);
        const mine = {
          s: BigInt(position.survivesAmount.toString()),
          d: BigInt(position.diesAmount.toString()),
        };
        const totals = {
          s: BigInt(market.totalSurvives.toString()),
          d: BigInt(market.totalDies.toString()),
        };
        const outcome = marketOutcomeSide(market);
        let payout = 0n;
        if (status === "voided") payout = mine.s + mine.d;
        else if (outcome === "survives")
          payout =
            totals.s === 0n
              ? mine.s + mine.d
              : settledPayout(mine.s, totals.s, totals.d, config.feeBps).net;
        else if (outcome === "dies")
          payout =
            totals.d === 0n
              ? mine.s + mine.d
              : settledPayout(mine.d, totals.d, totals.s, config.feeBps).net;
        out.push({ info, market, position, payout, status });
      });
      setRows(out);
    } catch (e) {
      setError((e as Error).message);
    }
  }, [connection, publicKey]);

  useEffect(() => {
    setRows(null);
    void load();
  }, [load]);

  if (!publicKey)
    return (
      <EmptyState title="Connect a wallet to see your positions">
        <button
          type="button"
          onClick={() => setVisible(true)}
          className="mt-2 rounded-full bg-survives px-3 py-1.5 text-sm font-semibold text-on-lime"
        >
          Connect wallet
        </button>
      </EmptyState>
    );
  if (error) return <ErrorState message={error} />;
  if (!rows)
    return (
      <div aria-busy="true" className="space-y-2">
        {Array.from({ length: 3 }, (_, i) => (
          <Skeleton key={i} className="h-20 w-full" />
        ))}
      </div>
    );
  if (rows.length === 0)
    return (
      <EmptyState title="No positions yet">
        Pick a pool on the{" "}
        <Link href="/" className="text-info underline">
          feed
        </Link>{" "}
        and back ▲ SURVIVES or ▼ DIES.
      </EmptyState>
    );

  const open = rows.filter((r) => r.status === "open");
  const claimable = rows.filter((r) => r.status !== "open" && !r.position.claimed);
  const settled = rows.filter((r) => r.status !== "open" && r.position.claimed);
  const totalClaimable = claimable.reduce((sum, r) => sum + r.payout, 0n);

  return (
    <div className="space-y-8">
      {viewing && (
        <p className="text-sm text-info">
          Read-only view of {viewing.toBase58()}. Connect that wallet to claim.
        </p>
      )}
      <Group
        title="Claimable payouts"
        note={claimable.length ? `Total ${susdc(totalClaimable)}` : undefined}
        rows={claimable}
        onClaimed={viewing ? undefined : load}
      />
      <Group title="Open positions" rows={open} />
      <Group title="Settled" rows={settled} />
    </div>
  );
}

function Group({
  title,
  note,
  rows,
  onClaimed,
}: {
  title: string;
  note?: string;
  rows: Row[];
  onClaimed?: () => void;
}) {
  return (
    <section aria-label={title}>
      <div className="mb-2 flex items-baseline justify-between">
        <h2 className="font-display text-xl">{title}</h2>
        {note && <span className="num text-sm text-survives-text">{note}</span>}
      </div>
      {rows.length === 0 ? (
        <p className="text-sm text-muted">None.</p>
      ) : (
        <ul className="divide-y divide-border/60 rounded-xl border border-border bg-surface">
          {rows.map((r) => {
            const outcome = marketOutcomeSide(r.market);
            return (
              <li
                key={r.info.market_pubkey}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <Link
                    href={`/market/${r.info.market_pubkey}`}
                    className="font-display text-base hover:underline"
                  >
                    {r.info.pool_name ?? "Pool"} ≥ {usd(r.info.threshold_usd)} ·{" "}
                    {horizonLabel(r.info.horizon)}
                  </Link>
                  <div className="num mt-0.5 flex flex-wrap gap-x-4 text-xs text-muted">
                    {r.position.survivesAmount.gtn(0) && (
                      <span className="text-survives-text">
                        ▲ {susdc(BigInt(r.position.survivesAmount.toString()))}
                      </span>
                    )}
                    {r.position.diesAmount.gtn(0) && (
                      <span className="text-dies-text">
                        ▼ {susdc(BigInt(r.position.diesAmount.toString()))}
                      </span>
                    )}
                    {r.status === "resolved" && outcome && (
                      <span>
                        Outcome <SideTag side={outcome} />
                      </span>
                    )}
                    {r.status === "voided" && <span className="text-info">Voided · refund</span>}
                  </div>
                </div>
                <div className="num flex items-center gap-3 text-sm">
                  {r.status !== "open" && <span>{susdc(r.payout)}</span>}
                  {onClaimed && (
                    <ClaimButton
                      marketPubkey={r.info.market_pubkey}
                      label={r.payout > 0n ? "Claim" : "Close"}
                      onClaimed={onClaimed}
                    />
                  )}
                  {r.status !== "open" && (
                    <Link
                      href={`/receipts/${r.info.market_pubkey}`}
                      className="text-xs text-info underline"
                    >
                      Receipt
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function safeKey(value: string) {
  try {
    return new PublicKey(value);
  } catch {
    return null;
  }
}
