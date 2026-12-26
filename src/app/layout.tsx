import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Unity — Inkchain Community Stats & 1,111 NFT Collection",
  description:
    "Verify your X Ink contributor rank and live Ink Mainnet onchain stats, mint your onchain Ink Unity Stats NFT, and unlock access to the 1,111-supply Unity collection.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="antialiased text-zinc-100 selection:bg-[#7132F5] selection:text-white"
        style={{ fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
