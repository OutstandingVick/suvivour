import { AgentChat } from "@/components/landing/AgentChat";
import { Benefits } from "@/components/landing/Benefits";
import { CheckScene } from "@/components/landing/CheckScene";
import { Faq } from "@/components/landing/Faq";
import { FinalCta } from "@/components/landing/FinalCta";
import { HedgeScene } from "@/components/landing/HedgeScene";
import { Hero } from "@/components/landing/Hero";
import { Intro } from "@/components/landing/intro/Intro";
import { LiveMarquee } from "@/components/landing/LiveMarquee";
import { PhotoBanner } from "@/components/landing/PhotoBanner";
import { PotScene } from "@/components/landing/PotScene";
import { ProofScene } from "@/components/landing/ProofScene";
import { SourcesStrip } from "@/components/landing/SourcesStrip";
import { StatsSection } from "@/components/landing/StatsSection";
import { Steps } from "@/components/landing/Steps";
import { getLandingData } from "@/lib/server/landing";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Suvivour · Will this pool still be here tomorrow?",
  description:
    "Survival odds for every new Solana pool, and parimutuel markets to back or hedge them. Devnet, test tokens only.",
};

/** Landing page: one idea per screen, dark and lavender sections in turn. */
export default async function Landing() {
  const d = await getLandingData();
  return (
    <>
      <Intro />
      <Hero />
      <SourcesStrip />
      <StatsSection
        pools={d.pools}
        openMarkets={d.openMarkets}
        avgSurvival={d.avgSurvival}
        featured={d.featured}
        liveMarkets={d.liveMarkets}
      />
      <Benefits />
      <CheckScene pools={d.scenePools} scored={d.pools} />
      <HedgeScene hedge={d.hedge} />
      <PotScene survives={d.pot.survives} dies={d.pot.dies} />
      <ProofScene receiptHref={d.receiptHref} />
      <AgentChat memo={d.memo} />
      <Steps />
      <PhotoBanner />
      <LiveMarquee pools={d.marquee} avg={d.avgSurvival} />
      <Faq />
      <FinalCta />
    </>
  );
}
