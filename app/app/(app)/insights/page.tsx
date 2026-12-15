import type { Metadata } from "next";
import { Eyebrow } from "@/components/Eyebrow";
import { SurvivalInsights } from "@/components/insights/SurvivalInsights";
import { ErrorState } from "@/components/States";
import { getSurvivalInsight } from "@/lib/server/insights";
import type { SurvivalInsight } from "@/lib/insights/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Survival by launchpad · Suvivour",
  description: "How many new Solana pools from each launchpad still have liquidity 1h, 6h and 24h later.",
};

export default async function InsightsPage() {
  let insight: SurvivalInsight | null = null;
  let failure: string | null = null;
  try {
    insight = await getSurvivalInsight();
  } catch (error) {
    failure = (error as Error).message;
  }
  return (
    <>
      <section className="mx-auto mb-10 max-w-2xl text-center">
        <Eyebrow>Insights</Eyebrow>
        <h1 className="mt-4 font-display text-4xl leading-tight text-text sm:text-5xl">
          Survival by launchpad
        </h1>
        <p className="mx-auto mt-4 max-w-lg text-base text-muted">
          How many new pools from each launchpad still hold liquidity 1h, 6h and 24h after we first
          see them.
        </p>
      </section>
      {failure || !insight ? (
        <ErrorState message={failure ?? "Could not load insights."} />
      ) : (
        <SurvivalInsights insight={insight} showTitle={false} />
      )}
    </>
  );
}
