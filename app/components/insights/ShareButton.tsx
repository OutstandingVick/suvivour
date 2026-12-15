"use client";
import { IconCheck, IconShare } from "@tabler/icons-react";
import { useState } from "react";

/** Copies the headline plus a link to /insights. */
export function ShareButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}/insights`;
    try {
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this:", `${text} ${url}`);
    }
  };
  return (
    <button
      type="button"
      onClick={share}
      className="inline-flex items-center gap-2 rounded-full bg-[var(--lime)] px-4 py-2 text-sm font-semibold text-[var(--on-lime)]"
    >
      {copied ? <IconCheck className="size-4" /> : <IconShare className="size-4" />}
      {copied ? "Copied" : "Share"}
    </button>
  );
}
