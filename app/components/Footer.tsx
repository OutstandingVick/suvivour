import Link from "next/link";
import { latestScoreAt } from "@/lib/server/data";
import { FooterBrand } from "./footer/FooterBrand";
import { FooterColumns } from "./footer/FooterColumns";
import { FooterScene } from "./footer/FooterScene";
// from "./footer/FooterColumns";
import { ServiceStatus } from "./footer/ServiceStatus";

export async function Footer() {
  const lastScoreAt = await latestScoreAt().catch(() => null);
  return (
    <footer className="relative">
      <div className="page-width px-4 pt-28 sm:px-6">
        <div className="grid gap-14 lg:grid-cols-[1.1fr_2fr]">
          <FooterBrand />
          <FooterColumns />
        </div>
        <div className="mt-16">
          <ServiceStatus lastScoreAt={lastScoreAt} />
        </div>
        <div className="mt-14 flex flex-wrap items-center justify-between gap-4 text-sm">
          <span className="text-muted">© 2026 Suvivour · devnet, test tokens only.</span>
          <div className="flex items-center gap-8">
            <Link href="/portfolio" className="text-muted hover:text-text">
              Portfolio
            </Link>
            <Link href="/pools" className="font-semibold text-text hover:opacity-70">
              Open the app →
            </Link>
          </div>
        </div>
      </div>
      <FooterScene />
    </footer>
  );
}
