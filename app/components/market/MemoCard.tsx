import { renderFactorValue, type Factor } from "@suvivour/core";
import { utc } from "@/lib/format";
import type { SnapshotMeta } from "@/lib/server/data";

interface Source {
  text: string;
  snapshot: SnapshotMeta;
}

/** Split the memo so each rendered factor value links to the snapshot it came from. */
function linkify(memo: string, sources: Source[]) {
  const ordered = [...sources].sort((a, b) => b.text.length - a.text.length);
  const out: (string | Source)[] = [];
  let rest = memo;
  while (rest) {
    let best: { index: number; source: Source } | null = null;
    for (const s of ordered) {
      const index = rest.indexOf(s.text);
      if (index >= 0 && (!best || index < best.index)) best = { index, source: s };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.index > 0) out.push(rest.slice(0, best.index));
    out.push(best.source);
    rest = rest.slice(best.index + best.source.text.length);
  }
  return out;
}

export function MemoCard({
  memo,
  memoSource,
  factors,
  snapshots,
}: {
  memo: string | null;
  memoSource: string | null;
  factors: Factor[];
  snapshots: Map<string, SnapshotMeta>;
}) {
  const sources: Source[] = factors.flatMap((f) => {
    const snapshot = f.sourceSnapshotId ? snapshots.get(f.sourceSnapshotId) : undefined;
    if (!snapshot || f.value === null || typeof f.value === "boolean") return [];
    return [{ text: renderFactorValue(f), snapshot }];
  });
  const used = new Map<string, SnapshotMeta>();

  return (
    <section
      aria-labelledby="memo-title"
      className="rounded-xl border border-border bg-surface p-5"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 id="memo-title" className="font-display text-xl">
          Agent memo
        </h2>
        <span className="text-xs text-muted">
          {memoSource === "llm" ? "LLM, grounded" : "Template"} · numbers checked
        </span>
      </div>
      {memo ? (
        <div className="mt-3 space-y-2 leading-relaxed">
          {memo.split("\n").map((line, i) => (
            <p key={i} className={line.startsWith("LP risk:") ? "text-text/90" : ""}>
              {linkify(line, sources).map((part, j) => {
                if (typeof part === "string") return part;
                used.set(part.snapshot.id, part.snapshot);
                return (
                  <a
                    key={j}
                    href={`/api/snapshots/${part.snapshot.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Source: CoinGecko · ${part.snapshot.endpoint} · fetched ${utc(part.snapshot.fetched_at)}`}
                    className="num text-info underline decoration-info/40 hover:decoration-info"
                  >
                    {part.text}
                  </a>
                );
              })}
            </p>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-sm text-muted">No memo was written for this score.</p>
      )}
      {used.size > 0 && (
        <ul className="mt-4 space-y-1 border-t border-border pt-3 text-xs text-muted">
          {[...used.values()].map((s) => (
            <li key={s.id} className="break-all">
              <span className="text-info">Source: CoinGecko</span> · <code>{s.endpoint}</code> ·
              fetched <span className="num">{utc(s.fetched_at)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
