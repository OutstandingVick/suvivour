"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Pools", active: (p: string) => p === "/" || p.startsWith("/market") },
  { href: "/portfolio", label: "Portfolio", active: (p: string) => p.startsWith("/portfolio") },
];

export function NavLinks({ className = "flex" }: { className?: string }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className={`${className} items-center gap-8 text-[15px]`}>
      {links.map((l) => {
        const active = l.active(pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`transition-colors ${active ? "text-text" : "text-muted hover:text-text"}`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
