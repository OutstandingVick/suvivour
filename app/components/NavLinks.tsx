"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export const links = [
  {
    href: "/pools",
    label: "Pools",
    active: (p: string) => p.startsWith("/pools") || p.startsWith("/market"),
  },
  { href: "/insights", label: "Insights", active: (p: string) => p.startsWith("/insights") },
  { href: "/portfolio", label: "Portfolio", active: (p: string) => p.startsWith("/portfolio") },
  { href: "/docs", label: "Docs", active: (p: string) => p.startsWith("/docs") },
];

export function NavLinks({ className = "flex" }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={`${className} items-center gap-2 text-[15px]`}>
      {links.map((l) => {
        const active = l.active(pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-3 py-1.5 transition-colors ${
              active ? "bg-text/10 font-semibold text-text" : "text-muted hover:text-text"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
