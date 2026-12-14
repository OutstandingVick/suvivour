"use client";

import { IconMenu2, IconSearch, IconX } from "@tabler/icons-react";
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
    <aside className="sticky top-[8.25rem] z-20 order-1 sm:top-20 lg:order-none lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)] lg:overflow-y-auto">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between rounded-2xl bg-surface px-4 py-3 text-sm font-semibold shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)] backdrop-blur lg:hidden"
      >
        <span>{current?.title ?? "Docs"}</span>
        {open ? (
          <IconX aria-hidden className="size-4" />
        ) : (
          <IconMenu2 aria-hidden className="size-4" />
        )}
      </button>

      <div
        className={`${open ? "block" : "hidden"} mt-2 max-h-[70vh] overflow-y-auto rounded-2xl bg-[var(--page)] p-3 shadow-xl lg:mt-0 lg:block lg:max-h-none lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none`}
      >
        <label className="relative block">
          <IconSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted"
          />
          <span className="sr-only">Search docs</span>
          <input
            ref={input}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search docs"
            className="w-full rounded-xl bg-surface py-2.5 pr-3.5 pl-9 text-sm placeholder:text-muted focus:ring-2 focus:ring-[var(--ink)]/30 focus:outline-none"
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
