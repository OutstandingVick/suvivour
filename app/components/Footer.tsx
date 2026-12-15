import { IconArrowRight } from "@tabler/icons-react";
import Link from "next/link";
import { getFooterData } from "@/lib/server/footer";
import { FooterBrand } from "./footer/FooterBrand";
import { FooterColumns } from "./footer/FooterColumns";
import { FooterScene } from "./footer/FooterScene";
import { ServiceStatus } from "./footer/ServiceStatus";

export async function Footer() {
  const { lastScoreAt, receiptHref } = await getFooterData().catch(() => ({
    lastScoreAt: null,
    receiptHref: null,
  }));
  return (
    <footer className="relative">
      <div className="page-width px-3 pt-16 sm:px-6 sm:pt-28">
        <div className="grid gap-10 sm:gap-14 lg:grid-cols-[1.1fr_2fr]">
          <FooterBrand />
          <FooterColumns receiptHref={receiptHref} />
        </div>
        <div className="mt-10 sm:mt-16">
          <ServiceStatus lastScoreAt={lastScoreAt} />
        </div>
        <div className="mt-8 flex flex-wrap sm:mt-14 items-center justify-between gap-4 text-sm">
          <span className="text-muted">© 2026 Suvivour · devnet, test tokens only.</span>
          <div className="flex items-center gap-8">
            <Link href="/portfolio" className="text-muted hover:text-text">
              Portfolio
            </Link>
            <Link href="/pools" className="font-semibold text-text hover:opacity-70">
              Open the app <IconArrowRight aria-hidden className="inline size-4 align-[-0.15em]" />
            </Link>
          </div>
        </div>
      </div>
      <FooterScene />
    </footer>
  );
}
