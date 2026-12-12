import { Eyebrow } from "@/components/Eyebrow";
import { Positions } from "./Positions";

export const metadata = { title: "My positions · Suvivour" };

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ wallet?: string }>;
}) {
  const { wallet } = await searchParams;
  return (
    <div className="space-y-6">
      <header className="mx-auto max-w-xl text-center">
        <Eyebrow>Portfolio</Eyebrow>
        <h1 className="mt-4 font-display text-4xl leading-tight sm:text-5xl">My positions</h1>
        <p className="mt-3 text-sm text-muted">
          Read straight from devnet for the connected wallet. Claim settled markets here.
        </p>
      </header>
      <Positions viewAddress={wallet} />
    </div>
  );
}
