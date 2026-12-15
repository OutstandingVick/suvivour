import Link from "next/link";

const columns = (receiptHref: string | null) => [
  {
    title: "Product",
    links: [
      { label: "Pools", href: "/pools" },
      { label: "Insights", href: "/insights" },
      { label: "Portfolio", href: "/portfolio" },
      { label: "How it works", href: "/#how" },
      { label: "FAQ", href: "/#faq" },
      { label: "Docs", href: "/docs" },
    ],
  },
  {
    title: "Build",
    links: [
      { label: "Source code", href: "https://github.com/OutstandingVick/suvivour" },
      { label: "Solana devnet", href: "https://explorer.solana.com/?cluster=devnet" },
    ],
  },
  {
    title: "Data",
    links: [
      { label: "Data from CoinGecko", href: "https://www.coingecko.com/en/api" },
      ...(receiptHref ? [{ label: "Latest receipt", href: receiptHref }] : []),
    ],
  },
];

/** Three quiet link columns with spaced uppercase labels, as in the reference footer. */
export function FooterColumns({ receiptHref }: { receiptHref: string | null }) {
  return (
    <div className="grid grid-cols-3 gap-4 sm:gap-10">
      {columns(receiptHref).map((col) => (
        <div key={col.title}>
          <p className="text-[10px] tracking-[0.18em] sm:text-[11px] text-muted uppercase">
            {col.title}
          </p>
          <ul className="mt-4 space-y-3 text-[13px] sm:mt-6 sm:space-y-4 sm:text-sm">
            {col.links.map((l) => {
              const external = l.href.startsWith("http");
              return (
                <li key={l.label}>
                  {external ? (
                    <a
                      href={l.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-text/80 hover:text-text"
                    >
                      {l.label}
                    </a>
                  ) : (
                    <Link href={l.href} className="text-text/80 hover:text-text">
                      {l.label}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}
