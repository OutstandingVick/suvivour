import { HeroVideo } from "./HeroVideo";
import { Pill } from "./Pill";
import { Reveal } from "./Reveal";

/** Full-bleed dark opener: one question, one line of context, two pills. */
export function Hero() {
  return (
    <section className="theme-dark relative isolate flex min-h-[92vh] items-center justify-center overflow-hidden px-6 pt-28 pb-20">
      <HeroVideo />
      <div className="relative mx-auto max-w-3xl text-center">
        <Reveal>
          <h1 className="display-xl text-text [text-shadow:0_2px_30px_rgba(0,0,0,0.35)]">
            Will this pool still be here
            <br />
            <span className="text-muted">tomorrow?</span>
          </h1>
        </Reveal>
        <Reveal delay={150}>
          <p className="lede mx-auto mt-6 max-w-xl text-[color-mix(in_srgb,var(--text)_85%,transparent)] [text-shadow:0_1px_18px_rgba(0,0,0,0.45)]">
            Survival odds for every new Solana pool, and markets to back them. Check a pool before
            you add liquidity, or hedge the one you&apos;re in.
          </p>
        </Reveal>
        <Reveal delay={300} className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <Pill href="/pools">Open the app</Pill>
          <Pill href="#how" tone="glass">
            How it works
          </Pill>
        </Reveal>
      </div>
      <a
        href="#stats"
        aria-label="Scroll to learn more"
        className="absolute bottom-8 left-1/2 flex h-10 w-6 -translate-x-1/2 justify-center rounded-full border border-border pt-2"
      >
        <span className="h-2 w-1 animate-bounce rounded-full bg-[var(--lavender)]" />
      </a>
    </section>
  );
}
