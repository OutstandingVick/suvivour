import { Side, Up } from "@/components/icons";
import Link from "next/link";
import { pct, usd } from "@/lib/format";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export interface MarqueePool {
  name: string;
  dex: string;
  liquidity: number | null;
  odds: number;
  href: string | null;
}

function Card({ p }: { p: MarqueePool }) {
  const up = p.odds >= 0.5;
  const body = (
    <div className="w-72 shrink-0 rounded-[1.75rem] bg-surface p-6">
      <p className={`num text-3xl tracking-tight ${up ? "text-survives-text" : "text-dies-text"}`}>
        <Side up={up} /> {pct(p.odds)}
      </p>
      <p className="mt-1 text-sm text-muted">{up ? "survives" : "dies"} · agent odds</p>
      <p className="mt-6 truncate font-semibold text-text">{p.name}</p>
      <p className="num text-sm text-muted">
        {usd(p.liquidity, { compact: true })} · {p.dex}
      </p>
    </div>
  );
  return p.href ? (
    <Link href={p.href} className="transition hover:-translate-y-1">
      {body}
    </Link>
  ) : (
    body
  );
}

/** Reviews-marquee equivalent: live pools drifting past, paused on hover. */
export function LiveMarquee({ pools, avg }: { pools: MarqueePool[]; avg: number }) {
  if (pools.length === 0) return null;
  const loop = [...pools, ...pools];
  return (
    <section className="overflow-hidden py-28">
      <Reveal>
        <SectionHeading title="Live right now" accent="from the latest scoring run" />
      </Reveal>
      <Reveal
        delay={100}
        className="mt-6 flex items-center justify-center gap-3 text-sm text-muted"
      >
        <span className="num text-2xl tracking-tight text-text">{pools.length}</span> pools ·
        <span className="num text-text">
          <Up /> {Math.round(avg * 100)}%
        </span>{" "}
        average survival
      </Reveal>
      <div className="relative mt-14 [mask-image:linear-gradient(90deg,transparent,black_8%,black_92%,transparent)]">
        <div className="marquee flex w-max gap-4" aria-label="Recently scored pools">
          {loop.map((p, i) => (
            <div key={i} aria-hidden={i >= pools.length}>
              <Card p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
