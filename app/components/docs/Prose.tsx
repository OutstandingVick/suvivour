import { g } from "@/components/icons";
import {
  IconAlertTriangle,
  IconArrowLeft,
  IconArrowRight,
  IconCircleCheck,
  IconLink,
} from "@tabler/icons-react";
import Link from "next/link";
import { CopyButton } from "./CopyButton";
import { DOCS, docHref } from "./nav";

const slugify = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

/** Page title block: eyebrow, Ovo headline, lede. */
export function DocHeader({
  eyebrow,
  title,
  lede,
}: {
  eyebrow: string;
  title: string;
  lede: string;
}) {
  return (
    <header className="border-b border-border/70 pb-8">
      <p className="text-[11px] tracking-[0.16em] text-muted uppercase">{eyebrow}</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight text-text sm:text-5xl">{title}</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">{lede}</p>
    </header>
  );
}

/** Section heading with an anchor link; the outline reads these. */
export function H2({ children }: { children: string }) {
  const id = slugify(children);
  return (
    <h2
      id={id}
      data-title={children}
      className="group mt-14 scroll-mt-24 font-display text-2xl tracking-tight text-text sm:text-3xl"
    >
      {children}
      <a
        href={`#${id}`}
        aria-label={`Link to ${children}`}
        className="ml-2 inline-flex align-middle text-muted opacity-0 transition group-hover:opacity-100"
      >
        <IconLink aria-hidden className="size-4" />
      </a>
    </h2>
  );
}

export function P({ children }: { children: React.ReactNode }) {
  return <p className="mt-4 max-w-2xl leading-relaxed text-text/85">{children}</p>;
}

export function List({ items }: { items: React.ReactNode[] }) {
  return (
    <ul className="mt-4 max-w-2xl space-y-2 text-text/85">
      {items.map((it, i) => (
        <li key={i} className="flex gap-3 leading-relaxed">
          <span aria-hidden className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]" />
          <span>{it}</span>
        </li>
      ))}
    </ul>
  );
}

export function C({ children }: { children: React.ReactNode }) {
  return <code className="num rounded-md bg-surface px-1.5 py-0.5 text-[0.9em]">{children}</code>;
}

/** Dark code block with a copy button. */
export function Code({ children, label }: { children: string; label?: string }) {
  return (
    <div className="mt-5 max-w-2xl overflow-hidden rounded-2xl bg-[var(--ink)] text-[color-mix(in_srgb,var(--lavender)_30%,white)]">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-[11px] tracking-wide text-white/50">
        <span>{label ?? "shell"}</span>
        <CopyButton text={children} />
      </div>
      <pre className="num overflow-x-auto p-4 text-[12px] leading-relaxed break-words whitespace-pre-wrap sm:text-[13px] sm:break-normal sm:whitespace-pre">
        <code>{children}</code>
      </pre>
    </div>
  );
}

/** Highlighted note. "warn" is brown, "tip" is lime-edged. */
export function Callout({
  kind = "tip",
  title,
  children,
}: {
  kind?: "tip" | "warn";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={`mt-6 max-w-2xl rounded-2xl border-l-4 bg-surface p-5 ${
        kind === "warn" ? "border-[var(--brown)]" : "border-[var(--lime)]"
      }`}
    >
      <p className="flex items-center gap-1.5 font-semibold text-text">
        {kind === "warn" ? (
          <IconAlertTriangle aria-hidden className="size-4 text-[var(--brown)]" />
        ) : (
          <IconCircleCheck aria-hidden className="size-4" />
        )}
        {title}
      </p>
      <div className="mt-1 text-sm leading-relaxed text-text/80">{children}</div>
    </div>
  );
}

/** Simple responsive table. */
export function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="mt-5 max-w-3xl overflow-x-auto rounded-2xl bg-surface">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-border/70 text-[11px] tracking-[0.12em] text-muted uppercase">
            {head.map((h) => (
              <th key={h} className="px-4 py-3 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border/40 last:border-0">
              {r.map((c, j) => (
                <td key={j} className="px-4 py-3 align-top text-text/85">
                  {typeof c === "string" ? g(c) : c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Previous / next links from the nav order. */
export function PrevNext({ slug }: { slug: string }) {
  const i = DOCS.findIndex((d) => d.slug === slug);
  const prev = DOCS[i - 1];
  const next = DOCS[i + 1];
  return (
    <nav
      aria-label="More docs"
      className="mt-16 grid max-w-3xl gap-3 border-t border-border/70 pt-8 sm:grid-cols-2"
    >
      {prev ? (
        <Link
          href={docHref(prev.slug)}
          className="rounded-2xl bg-surface p-5 transition hover:bg-surface-2"
        >
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            <IconArrowLeft aria-hidden className="size-3.5" /> Previous
          </span>
          <span className="mt-1 block font-semibold text-text">{prev.title}</span>
        </Link>
      ) : (
        <span />
      )}
      {next && (
        <Link
          href={docHref(next.slug)}
          className="rounded-2xl bg-surface p-5 text-right transition hover:bg-surface-2"
        >
          <span className="inline-flex items-center gap-1 text-xs text-muted">
            Next <IconArrowRight aria-hidden className="size-3.5" />
          </span>
          <span className="mt-1 block font-semibold text-text">{next.title}</span>
        </Link>
      )}
    </nav>
  );
}
