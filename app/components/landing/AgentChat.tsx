import { g } from "@/components/icons";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** "Support from real people" equivalent: the agent's reasoning as a chat, using a live memo. */
export function AgentChat({ memo }: { memo: { pool: string; text: string } | null }) {
  const answer =
    memo?.text ??
    "Liquidity has held above the threshold for the last few snapshots, and no single holder dominates. Odds lean ▲ SURVIVES.";
  const lines = answer
    .split(/(?<=\.)\s+/)
    .filter(Boolean)
    .slice(0, 3);
  return (
    <section className="px-3 sm:px-[5vw] py-32">
      <div className="mx-auto grid max-w-none items-center gap-16 lg:grid-cols-2">
        <Reveal>
          <SectionHeading
            align="left"
            title="Reasons,"
            accent="not just a number"
            body="Every score comes with a short memo listing the figures behind it, checked against the data before it is shown."
          />
        </Reveal>
        <Reveal delay={150}>
          <div className="rounded-[2rem] bg-surface p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-border/60 pb-4 text-sm">
              <span className="font-semibold text-text">Suvivour agent</span>
              <span className="num text-muted">just now</span>
            </div>
            <div className="mt-6 space-y-3 text-sm">
              <p className="ml-auto w-fit max-w-[80%] rounded-3xl rounded-br-md bg-[var(--ink)] px-4 py-3 text-[color-mix(in_srgb,var(--lavender)_25%,white)]">
                Will {memo?.pool ?? "this pool"} still be here tomorrow?
              </p>
              {lines.map((l, i) => (
                <p
                  key={i}
                  className="w-fit max-w-[85%] rounded-3xl rounded-bl-md bg-surface-2 px-4 py-3 text-text"
                >
                  {g(l)}
                </p>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
