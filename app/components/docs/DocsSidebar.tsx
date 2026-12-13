"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { DOCS, docHref } from "./nav";

/** Sidebar with live search (press "/" to focus). On phones it collapses into a menu. */
export function DocsSidebar() {
  const path = usePathname();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement)?.closest("input, textarea");
      if (e.key === "/" && !typing) {
        e.preventDefault();
        setOpen(true);
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => setOpen(false), [path]);

  const results = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    return DOCS.filter((d) =>
      words.every((w) => `${d.title} ${d.summary} ${d.keywords}`.toLowerCase().includes(w)),
    );
  }, [q]);
  const sections = [...new Set(results.map((d) => d.section))];
  const current = DOCS.find((d) => docHref(d.slug) === path);

  return (
    <aside className="lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)] lg:overflow-y-auto">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-2xl bg-surface px-4 py-3 text-sm font-semibold lg:hidden"
      >
        <span>{current?.title ?? "Docs"}</span>
        <span aria-hidden>{open ? "✕" : "☰"}</span>
      </button>

      <div className={`${open ? "block" : "hidden"} mt-3 lg:mt-0 lg:block`}>
        <label className="relative block">
          <span className="sr-only">Search docs</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search docs"
            className="w-full rounded-xl bg-surface px-3.5 py-2.5 text-sm placeholder:text-muted focus:ring-2 focus:ring-[var(--ink)]/30 focus:outline-none"
          />
          <kbd className="absolute top-1/2 right-3 -translate-y-1/2 rounded border border-border px-1.5 text-[11px] text-muted">
            /
          </kbd>
        </label>

        <nav aria-label="Docs" className="mt-6 space-y-6 text-sm">
          {sections.map((s) => (
            <div key={s}>
              <p className="px-3 text-[11px] tracking-[0.16em] text-muted uppercase">{s}</p>
              <ul className="mt-2 space-y-0.5">
                {results
                  .filter((d) => d.section === s)
                  .map((d) => {
                    const href = docHref(d.slug);
                    const active = href === path;
                    return (
                      <li key={d.slug}>
                        <Link
                          href={href}
                          aria-current={active ? "page" : undefined}
                          className={`block rounded-lg px-3 py-2 transition ${
                            active
                              ? "bg-[var(--ink)] font-semibold text-[var(--lime)]"
                              : "text-text/80 hover:bg-surface"
                          }`}
                        >
                          {d.title}
                        </Link>
                      </li>
                    );
                  })}
              </ul>
            </div>
          ))}
          {results.length === 0 && <p className="px-3 text-muted">Nothing matches “{q}”.</p>}
        </nav>
      </div>
    </aside>
  );
}
