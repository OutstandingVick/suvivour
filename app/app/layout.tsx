import type { Metadata } from "next";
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

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${ovo.variable} ${mulish.variable} min-h-screen bg-bg text-text antialiased`}
      >
        <WalletProviders>
          <Header />
          <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
          <Footer />
        </WalletProviders>
      </body>
    </html>
  );
}
