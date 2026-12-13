import type { Metadata } from "next";
import { DocsSidebar } from "@/components/docs/DocsSidebar";
import { DocsToc } from "@/components/docs/DocsToc";

export const metadata: Metadata = {
  title: { default: "Docs · Suvivour", template: "%s · Suvivour docs" },
  description:
    "How Suvivour scores new Solana pools, runs survival markets and proves every outcome.",
};

/** Three columns on wide screens: search + nav, the page, and an on-this-page outline. */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="page-width px-4 py-6 sm:py-14">
      <div className="grid gap-4 lg:gap-10 lg:grid-cols-[220px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)_200px]">
        <DocsSidebar />
        <article id="doc" className="order-3 mt-4 min-w-0 lg:order-none lg:mt-0">
          {children}
        </article>
        <DocsToc />
      </div>
    </div>
  );
}
