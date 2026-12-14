import { IconTriangleFilled, IconTriangleInvertedFilled } from "@tabler/icons-react";
import { Fragment, type ReactNode } from "react";

/**
 * Shared Tabler icons for the survival sides. Colour still always travels with a label:
 * ▲ SURVIVES / ▼ DIES become a filled triangle icon next to the same word.
 */
const inline = "inline-block size-[0.72em] shrink-0 align-[-0.04em]";

export function Up({ className = "" }: { className?: string }) {
  return <IconTriangleFilled aria-hidden className={`${inline} ${className}`} />;
}

export function Down({ className = "" }: { className?: string }) {
  return <IconTriangleInvertedFilled aria-hidden className={`${inline} ${className}`} />;
}

/** Side icon for a boolean: up when the pool is expected to survive. */
export function Side({ up, className = "" }: { up: boolean; className?: string }) {
  return up ? <Up className={className} /> : <Down className={className} />;
}

/** Renders text with every ▲ / ▼ swapped for the matching Tabler icon. */
export function g(text: string): ReactNode {
  if (!/[▲▼]/.test(text)) return text;
  return text
    .split(/([▲▼])/)
    .map((part, i) =>
      part === "▲" ? (
        <Up key={i} />
      ) : part === "▼" ? (
        <Down key={i} />
      ) : (
        <Fragment key={i}>{part}</Fragment>
      ),
    );
}
