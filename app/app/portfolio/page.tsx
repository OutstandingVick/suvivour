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
      <header className="max-w-2xl">
        <h1 className="font-display text-3xl leading-tight sm:text-4xl">My positions</h1>
        <p className="mt-2 text-sm text-muted">
          Read straight from devnet for the connected wallet. Claim settled markets here.
        </p>
      </header>
      <Positions viewAddress={wallet} />
    </div>
  );
}
