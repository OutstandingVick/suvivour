"use client";

import { Down, Up } from "@/components/icons";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { PublicKey } from "@solana/web3.js";
import { settledPayout } from "@suvivour/core/browser";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ClaimButton } from "@/components/ClaimButton";
import { HeroNumber } from "@/components/HeroNumber";
import { Panel } from "@/components/Panel";
import { PoolTile } from "@/components/PoolTile";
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
        <p>
          Your <Up /> SURVIVES and <Down /> DIES bets, payouts and receipts show up here.
        </p>
        <button
          type="button"
          onClick={() => setVisible(true)}
          className="mt-4 rounded-full bg-survives px-5 py-2.5 text-sm font-semibold text-on-lime transition hover:opacity-90"
        >
          Connect wallet
        </button>
      </EmptyState>
    );
  if (error) return <ErrorState message={error} />;
  if (!rows)
    return (
      <div aria-busy="true" className="space-y-6">
        <Skeleton className="h-20 w-full rounded-3xl" />
        {Array.from({ length: 2 }, (_, i) => (
          <Skeleton key={i} className="h-48 w-full rounded-3xl" />
        ))}
      </div>
    );
  if (rows.length === 0)
    return (
      <EmptyState title="No positions yet">
        Pick a pool on the{" "}
        <Link href="/pools" className="text-info underline">
          feed
        </Link>{" "}
        and back <Up /> SURVIVES or <Down /> DIES.
      </EmptyState>
    );

  const open = rows.filter((r) => r.status === "open");
  const claimable = rows.filter((r) => r.status !== "open" && !r.position.claimed);
  const settled = rows.filter((r) => r.status !== "open" && r.position.claimed);
  const totalClaimable = claimable.reduce((sum, r) => sum + r.payout, 0n);
  const staked = (list: Row[]) =>
    list.reduce(
      (sum, r) =>
        sum +
        BigInt(r.position.survivesAmount.toString()) +
        BigInt(r.position.diesAmount.toString()),
      0n,
    );
  const stats = [
    { label: "Positions", value: String(rows.length), tone: "text-text" },
    { label: "Staked in open markets", value: susdc(staked(open)), tone: "text-text" },
    { label: "Settled", value: String(settled.length), tone: "text-info" },
  ];

  return (
    <div className="space-y-6">
      {viewing && (
        <p className="num break-all rounded-full bg-surface px-4 py-2 text-xs text-info">
          Read-only view of {viewing.toBase58()}. Connect that wallet to claim.
        </p>
      )}
      <div className="py-4">
        <HeroNumber
          label="Ready to claim"
          value={susdc(totalClaimable)}
          sub={`${claimable.length} market${claimable.length === 1 ? "" : "s"} settled in your favour or voided`}
        />
      </div>
      <dl className="grid grid-cols-3 gap-px overflow-hidden rounded-3xl bg-border/40">
        {stats.map((s) => (
          <div key={s.label} className="bg-surface px-6 py-5">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className={`num mt-1 text-xl ${s.tone}`}>{s.value}</dd>
          </div>
        ))}
      </dl>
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
    <Panel
      title={
        <>
          {title} <span className="num ml-1 text-xs font-normal text-muted">{rows.length}</span>
        </>
      }
      actions={note && <span className="num text-sm font-semibold text-survives-text">{note}</span>}
    >
      {rows.length === 0 ? (
        <p className="px-5 py-8 text-center text-sm text-muted">Nothing here yet.</p>
      ) : (
        <ul className="divide-y divide-border/50">
          {rows.map((r) => {
            const outcome = marketOutcomeSide(r.market);
            return (
              <li
                key={r.info.market_pubkey}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 transition hover:bg-surface-2/60"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <PoolTile name={r.info.pool_name ?? "Pool"} size="sm" />
                  <div className="min-w-0">
                    <Link
                      href={`/market/${r.info.market_pubkey}`}
                      className="font-semibold text-text hover:underline"
                    >
                      {r.info.pool_name ?? "Pool"} ≥ {usd(r.info.threshold_usd)} ·{" "}
                      {horizonLabel(r.info.horizon)}
                    </Link>
                    <div className="num mt-0.5 flex flex-wrap gap-x-4 text-xs text-muted">
                      {r.position.survivesAmount.gtn(0) && (
                        <span className="text-survives-text">
                          <Up /> {susdc(BigInt(r.position.survivesAmount.toString()))}
                        </span>
                      )}
                      {r.position.diesAmount.gtn(0) && (
                        <span className="text-dies-text">
                          <Down /> {susdc(BigInt(r.position.diesAmount.toString()))}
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
                </div>
                <div className="num flex items-center gap-3 text-sm">
                  {r.status !== "open" && (
                    <span className="font-semibold text-text">{susdc(r.payout)}</span>
                  )}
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
    </Panel>
  );
}

function safeKey(value: string) {
  try {
    return new PublicKey(value);
  } catch {
    return null;
  }
}
