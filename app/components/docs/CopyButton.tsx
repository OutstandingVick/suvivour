"use client";

import { IconCheck, IconCopy } from "@tabler/icons-react";
import { useState } from "react";

export function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text).catch(() => {});
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-white/70 hover:bg-white/10 hover:text-white"
    >
      {done ? (
        <IconCheck aria-hidden className="size-3.5" />
      ) : (
        <IconCopy aria-hidden className="size-3.5" />
      )}
      {done ? "Copied" : "Copy"}
    </button>
  );
}
