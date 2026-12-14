"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { links } from "./NavLinks";

/** Phones: the main links fold into a menu button that opens a panel under the header. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div ref={ref} className="md:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((o) => !o)}
        className="grid size-10 place-items-center rounded-full bg-text/10 text-text transition hover:bg-text/15"
      >
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden fill="none">
          {open ? (
            <path
              d="M4 4l10 10M14 4L4 14"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M2.5 5h13M2.5 9h13M2.5 13h13"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          )}
        </svg>
      </button>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Main"
          className="absolute inset-x-4 top-[calc(100%-0.25rem)] z-50 rounded-3xl bg-[var(--page)] p-2 shadow-[0_20px_48px_-16px_rgba(0,0,0,0.35)] ring-1 ring-border"
        >
          <ul>
            {links.map((l) => {
              const active = l.active(pathname);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3.5 text-base transition ${
                      active
                        ? "bg-[var(--ink)] font-semibold text-[var(--lime)]"
                        : "text-text hover:bg-text/5"
                    }`}
                  >
                    {l.label}
                    <span aria-hidden className={active ? "" : "text-muted"}>
                      →
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-1 border-t border-border/60 px-4 pt-3 pb-2 text-xs text-muted">
            Devnet · test sUSDC only
          </p>
        </nav>
      )}
    </div>
  );
}
