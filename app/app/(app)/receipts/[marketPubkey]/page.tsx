import { IconArrowLeft, IconCircleCheckFilled } from "@tabler/icons-react";
import { Eyebrow } from "@/components/Eyebrow";
import { PublicKey } from "@solana/web3.js";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoinGeckoAttribution } from "@/components/Attribution";
import { SideTag } from "@/components/Odds";
import { RawJson } from "@/components/RawJson";
import { ErrorState } from "@/components/States";
import { explorerAddress, explorerTx } from "@/lib/env";
import { shortAddress, usd, utc } from "@/lib/format";
import { loadVerifiedReceipt } from "@/lib/server/receipt";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ marketPubkey: string }> };

export async function generateMetadata({ params }: Props) {
  const { marketPubkey } = await params;
  return { title: `Receipt ${shortAddress(marketPubkey)} · Suvivour` };
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border/60 py-3 last:border-0 sm:grid-cols-[200px_1fr]">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="num min-w-0 break-all text-sm text-text">{children}</dd>
    </div>
  );
}

export default async function ReceiptPage({ params }: Props) {
  const { marketPubkey } = await params;
  try {
    if (new PublicKey(marketPubkey).toBase58() !== marketPubkey) notFound();
  } catch {
    notFound();
  }

  let data;
  try {
    data = await loadVerifiedReceipt(marketPubkey);
  } catch (error) {
    return <ErrorState message={(error as Error).message} />;
  }
  if (!data) notFound();
  const { receipt, state, snapshot, verification } = data;
  const threshold = state ? Number(state.thresholdUsdCents) / 100 : null;

  return (
    <article className="mx-auto max-w-3xl space-y-6">
      <nav aria-label="Breadcrumb" className="text-sm text-muted">
        <Link href={`/market/${marketPubkey}`} className="hover:text-text">
          <IconArrowLeft aria-hidden className="inline size-4 align-[-0.15em]" /> Back to market
        </Link>
      </nav>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Eyebrow>Resolution receipt</Eyebrow>
          <h1 className="mt-3 font-display text-4xl">
            {receipt.outcome === "voided" ? (
              <span className="text-info">Voided</span>
            ) : (
              <SideTag side={receipt.outcome} />
            )}
          </h1>
        </div>
        {verification.status === "verified" && (
          <span
            role="status"
            className="rounded-full bg-surface px-3 py-1 text-sm font-semibold text-survives-text"
          >
            <IconCircleCheckFilled aria-hidden className="inline size-4 align-[-0.15em]" /> Hash
            verified
          </span>
        )}
        {verification.status === "mismatch" && (
          <span
            role="alert"
            className="rounded-full border border-dies bg-surface px-3 py-1 text-sm font-semibold text-dies-text"
          >
            ✗ Mismatch · {verification.reason}
          </span>
        )}
        {verification.status === "unavailable" && (
          <span className="rounded-full bg-surface px-3 py-1 text-sm text-info">
            Not verifiable · {verification.reason}
          </span>
        )}
      </header>

      <p className="text-sm text-muted">
        The server re-hashed the stored CoinGecko response with SHA-256 and compared it with the
        receipt and the hash the resolver wrote on-chain. It also re-derived the observed liquidity
        and outcome from those bytes.
      </p>

      <dl className="rounded-3xl bg-surface px-5 sm:px-6">
        <Row label="Market">
          <a
            href={explorerAddress(marketPubkey)}
            target="_blank"
            rel="noopener noreferrer"
            className="text-info underline"
          >
            {marketPubkey}
          </a>
        </Row>
        <Row label="Threshold">{threshold === null ? "—" : usd(threshold, { cents: true })}</Row>
        <Row label="Observed liquidity">{usd(receipt.observed_liquidity_usd, { cents: true })}</Row>
        <Row label="Resolved at">{utc(receipt.resolved_at)}</Row>
        <Row label="Resolve transaction">
          {receipt.resolve_tx ? (
            <a
              href={explorerTx(receipt.resolve_tx)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-info underline"
            >
              {receipt.resolve_tx}
            </a>
          ) : (
            "—"
          )}
        </Row>
        <Row label="Snapshot fetched at">{utc(snapshot?.fetched_at)}</Row>
        <Row label="Snapshot endpoint">
          <code>{snapshot?.endpoint ?? "—"}</code>
        </Row>
        <Row label="raw_sha256 (receipt)">
          <code>{receipt.raw_sha256 ?? "—"}</code>
        </Row>
        <Row label="Re-computed hash">
          <code>{"computedHash" in verification ? (verification.computedHash ?? "—") : "—"}</code>
        </Row>
        <Row label="snapshot_hash (on-chain)">
          <code>{state?.snapshotHash ?? "—"}</code>
        </Row>
      </dl>

      {snapshot?.raw_text ? (
        <RawJson text={snapshot.raw_text} />
      ) : (
        <p className="text-sm text-muted">Raw JSON is not stored for this receipt.</p>
      )}
      <CoinGeckoAttribution />
    </article>
  );
}
