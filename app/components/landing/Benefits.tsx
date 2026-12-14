import { IconArrowsDownUp, IconClock, IconHash, IconShieldCheck } from "@tabler/icons-react";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

const items = [
  {
    icon: <IconClock className="size-5" />,
    title: "Scored every 15 min",
    body: "New pools get odds within one scoring run of being listed.",
  },
  {
    icon: <IconArrowsDownUp className="size-5" />,
    title: "Two sides, one pot",
    body: "Back SURVIVES or DIES. Winners split the pot by stake.",
  },
  {
    icon: <IconShieldCheck className="size-5" />,
    title: "Hedge your LP",
    body: "Size a DIES bet against a position you already hold.",
  },
  {
    icon: <IconHash className="size-5" />,
    title: "Provable results",
    body: "Each outcome ships with the snapshot hash on-chain.",
  },
];

/** "Your money, across every border" equivalent: dark centred heading over four quiet benefits. */
export function Benefits() {
  return (
    <section className="theme-dark px-6 py-32">
      <Reveal>
        <SectionHeading
          title="Your liquidity,"
          accent="with eyes on it"
          body="Everything you need to decide about a pool in its first day, in one place."
        />
      </Reveal>
      <div className="mx-auto mt-16 grid max-w-5xl gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((it, i) => (
          <Reveal key={it.title} delay={100 * i}>
            <div className="h-full rounded-[1.75rem] bg-white/[0.06] p-6 ring-1 ring-white/10">
              <span
                aria-hidden
                className="grid h-11 w-11 place-items-center rounded-full bg-white/10 text-sm text-[var(--lime)]"
              >
                {it.icon}
              </span>
              <h3 className="mt-6 font-semibold tracking-[-0.02em] text-[color-mix(in_srgb,var(--lavender)_20%,white)]">
                {it.title}
              </h3>
              <p className="mt-1 text-sm text-[color-mix(in_srgb,var(--lavender)_70%,transparent)]">
                {it.body}
              </p>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
