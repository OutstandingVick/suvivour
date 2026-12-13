import Link from "next/link";

type Tone = "cream" | "glass" | "ink" | "lime";

const tones: Record<Tone, string> = {
  cream: "bg-[color-mix(in_srgb,var(--lavender)_25%,white)] text-[var(--ink)] hover:opacity-90",
  glass:
    "bg-[color-mix(in_srgb,var(--lavender)_16%,transparent)] text-text ring-1 ring-white/10 backdrop-blur-xl hover:bg-[color-mix(in_srgb,var(--lavender)_24%,transparent)]",
  ink: "bg-[var(--ink)] text-[color-mix(in_srgb,var(--lavender)_25%,white)] hover:opacity-90",
  lime: "bg-survives text-on-lime hover:opacity-90",
};

/** Fully rounded call-to-action, the landing page's only button shape. */
export function Pill({
  href,
  tone = "cream",
  children,
  external = false,
}: {
  href: string;
  tone?: Tone;
  children: React.ReactNode;
  external?: boolean;
}) {
  const cls = `inline-flex items-center gap-2 rounded-full px-6 py-3 text-[15px] font-semibold tracking-[-0.02em] transition ${tones[tone]}`;
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  ) : (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
