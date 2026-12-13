/** Docs table of contents. Order here is the sidebar order and the prev/next order. */
export interface DocPage {
  slug: string;
  title: string;
  summary: string;
  section: "Start" | "How it works" | "Build";
  /** Extra words the sidebar search should match. */
  keywords: string;
}

export const DOCS: DocPage[] = [
  {
    slug: "",
    title: "Introduction",
    summary: "What Suvivour is and what it is not.",
    section: "Start",
    keywords: "overview about devnet survival odds",
  },
  {
    slug: "quickstart",
    title: "Quickstart",
    summary: "Wallet on devnet, test sUSDC, first bet, claim.",
    section: "Start",
    keywords: "phantom solflare faucet wallet bet claim",
  },
  {
    slug: "scoring",
    title: "Survival scores",
    summary: "The rules, the factors and where each number comes from.",
    section: "How it works",
    keywords: "odds factors liquidity locked mint freeze holders memo coingecko",
  },
  {
    slug: "markets",
    title: "Markets",
    summary: "Thresholds, horizons and how the agent opens and seeds markets.",
    section: "How it works",
    keywords: "threshold horizon 1h 24h agent seed caps",
  },
  {
    slug: "payouts",
    title: "Payouts",
    summary: "Parimutuel maths, fees, and a calculator.",
    section: "How it works",
    keywords: "parimutuel calculator fee profit hedge claim",
  },
  {
    slug: "resolution",
    title: "Resolution & receipts",
    summary: "How outcomes are decided, voided and proven.",
    section: "How it works",
    keywords: "resolver void receipt hash sha-256 verify",
  },
  {
    slug: "api",
    title: "API & Blinks",
    summary: "Read survival odds from your own app, or bet from a Blink.",
    section: "Build",
    keywords: "endpoint json cors blink action solana actions",
  },
  {
    slug: "faq",
    title: "FAQ & glossary",
    summary: "Short answers and the words we use.",
    section: "Build",
    keywords: "questions terms definitions",
  },
];

export const docHref = (slug: string) => (slug ? `/docs/${slug}` : "/docs");
