"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** "On this page" outline built from the article's h2s, highlighting the one in view. */
export function DocsToc() {
  const path = usePathname();
  const [heads, setHeads] = useState<{ id: string; text: string }[]>([]);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLHeadingElement>("#doc h2[id]")];
    setHeads(els.map((e) => ({ id: e.id, text: e.dataset.title ?? e.textContent ?? "" })));
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target.id);
        if (seen[0]) setActive(seen[0]);
      },
      { rootMargin: "-90px 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [path]);

  if (heads.length < 2) return <div className="hidden xl:block" />;

  const links = (onPick?: () => void) => (
    <ul className="mt-3 space-y-2 border-l border-border">
      {heads.map((h) => (
        <li key={h.id}>
          <a
            href={`#${h.id}`}
            onClick={onPick}
            className={`-ml-px block border-l-2 py-0.5 pl-3 transition ${
              active === h.id
                ? "border-[var(--ink)] font-semibold text-text"
                : "border-transparent text-muted hover:text-text"
            }`}
          >
            {h.text}
          </a>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="order-2 lg:order-none xl:sticky xl:top-24 xl:self-start">
      {/* Phones and tablets: a folding outline above the article. */}
      <details className="group rounded-2xl bg-surface px-4 py-3 text-sm lg:hidden" id="toc-mobile">
        <summary className="flex cursor-pointer list-none items-center justify-between font-semibold text-text">
          On this page
          <span aria-hidden className="text-muted transition group-open:rotate-180">
            ▾
          </span>
        </summary>
        {links(() => document.getElementById("toc-mobile")?.removeAttribute("open"))}
      </details>
      <nav aria-label="On this page" className="hidden text-sm xl:block">
        <p className="text-[11px] tracking-[0.16em] text-muted uppercase">On this page</p>
        {links()}
      </nav>
    </div>
  );
}
