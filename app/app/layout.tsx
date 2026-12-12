import type { Metadata, Viewport } from "next";
import { Mulish, Ovo } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { WalletProviders } from "@/components/WalletProviders";
import "./globals.css";

const ovo = Ovo({ variable: "--font-ovo", weight: "400", subsets: ["latin"] });
const mulish = Mulish({ variable: "--font-mulish", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Suvivour · Will this pool still be here tomorrow?",
  description: "Parimutuel survival markets on new Solana pools, scored from CoinGecko data.",
};

export const viewport: Viewport = { themeColor: "#c8bcdc" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body
        className={`${ovo.variable} ${mulish.variable} min-h-screen bg-page text-text antialiased`}
      >
        <WalletProviders>
          <Header />
          <main className="page-width px-4 py-10 sm:py-14">{children}</main>
          <Footer />
        </WalletProviders>
      </body>
    </html>
  );
}
