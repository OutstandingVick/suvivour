import { Pill } from "./Pill";
import { Reveal } from "./Reveal";

/** Closing call to action on ink. */
export function FinalCta() {
  return (
    <section className="px-4 pb-16 sm:px-6">
      <Reveal className="theme-dark relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] px-6 py-24 text-center">
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-40 left-1/2 h-80 w-[60%] -translate-x-1/2 rounded-full bg-[var(--lime)] opacity-15 blur-[100px]"
        />
        <h2 className="display-lg relative text-text">
          Read the pool
          <br />
          <span className="text-muted">before it reads you</span>
        </h2>
        <p className="lede relative mx-auto mt-5 max-w-md text-muted">
          Free on devnet. Grab test sUSDC from the faucet and place your first bet in a minute.
        </p>
        <div className="relative mt-9 flex flex-wrap justify-center gap-3">
          <Pill href="/pools" tone="lime">
            Open the app
          </Pill>
          <Pill href="/portfolio" tone="glass">
            My positions
          </Pill>
        </div>
      </Reveal>
    </section>
  );
}
