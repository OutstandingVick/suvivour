"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "suvivour:devnet-banner-dismissed";

/** Thin announcement bar above the header: Suvivour runs on devnet with test tokens. */
export function DevnetBanner() {
  const [hidden, setHidden] = useState(false);
  useEffect(() => setHidden(localStorage.getItem(KEY) === "1"), []);
  if (hidden) return null;

  return (
    <div className="relative bg-[var(--ink)] px-10 py-2.5 text-center text-[13px] leading-snug text-[#C8BCDC]">
      <span
        aria-hidden
        className="mr-2 inline-block size-2 rounded-full bg-[var(--lime)] align-middle"
      />
      <span className="font-semibold text-white">Suvivour is live on Solana devnet.</span>{" "}
      <span className="hidden sm:inline">Test sUSDC only, nothing here has real value.</span>{" "}
      <Link
        href="/docs/quickstart"
        className="ml-1 font-semibold whitespace-nowrap text-white underline underline-offset-4 hover:text-[var(--lime)]"
      >
        Get test sUSDC
      </Link>
      <button
        type="button"
        aria-label="Dismiss devnet notice"
        onClick={() => {
          localStorage.setItem(KEY, "1");
          setHidden(true);
        }}
        className="absolute top-1/2 right-3 grid size-7 -translate-y-1/2 place-items-center rounded-full text-[#C8BCDC] transition hover:bg-white/10 hover:text-white"
      >
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden fill="none">
          <path
            d="M2 2l8 8M10 2l-8 8"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
}
