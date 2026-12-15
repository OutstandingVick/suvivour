import type { Headline } from "@/lib/insights/headline";
import { ShareButton } from "./ShareButton";

/** The auto-written headline with its share action. */
export function HeadlineCard({ headline }: { headline: Headline | null }) {
  return (
    <div className="theme-dark rounded-3xl bg-[var(--ink)] p-6 sm:p-8">
      <p className="text-xs tracking-wide text-muted">From the latest snapshots</p>
      <p className="mt-3 font-display text-2xl leading-snug text-text sm:text-3xl">
        {headline ? headline.text : "Not enough data yet for a headline."}
      </p>
      {headline && (
        <div className="mt-6">
          <ShareButton text={headline.text} />
        </div>
      )}
    </div>
  );
}
