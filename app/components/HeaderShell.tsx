"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/**
 * On the landing page the header floats over the dark hero with light ink, then turns into
 * the usual lavender glass bar once you scroll. Everywhere else it is the glass bar.
 */
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const landing = usePathname() === "/";
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    if (!landing) return;
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [landing]);
  const overHero = landing && !scrolled;
  return (
    <header
      className={`${landing ? "fixed inset-x-0" : "sticky"} top-0 z-30 transition-colors duration-500 ${
        overHero
          ? "theme-dark border-b border-transparent [background:transparent]"
          : "border-b border-border/60 bg-page/80 backdrop-blur-md"
      }`}
    >
      {children}
    </header>
  );
}
