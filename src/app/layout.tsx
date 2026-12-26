import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { UnityShell } from "@/components/UnityShell";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Unity — Inkchain Identity, Stats Pass & 1,111 Collection",
  description:
    "Verify your Proof of Ink rank and live Ink Mainnet activity. Mint your Stats NFT to unlock the 1,111-supply Unity collection.",
};

export const viewport: Viewport = {
  themeColor: "#0c0b10",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${geistMono.variable} dark`}>
      <head>
        <meta name="color-scheme" content="only dark" />
      </head>
      <body className="bg-[#0c0b10] text-[#fcfaff] antialiased selection:bg-[#c9afff] selection:text-[#180e2d]">
        <UnityShell>{children}</UnityShell>
      </body>
    </html>
  );
}
