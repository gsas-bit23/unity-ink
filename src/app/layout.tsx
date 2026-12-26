import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import { UnityShell } from "@/components/UnityShell";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-geist",
  weight: ["400", "500", "600", "700", "800"],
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
    "Verify your Proof of Ink rank and live Ink Mainnet activity. Mint your Stats NFT to unlock the 1,111-supply Unity 3D vinyl collection.",
};

export const viewport: Viewport = {
  themeColor: "#0c081b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${jakarta.variable} ${geistMono.variable} dark`}>
      <head>
        <meta name="color-scheme" content="only dark" />
      </head>
      <body className="bg-[#0c081b] text-[#fcfaff] antialiased selection:bg-[#d3b8ff] selection:text-[#160b2e]">
        <UnityShell>{children}</UnityShell>
      </body>
    </html>
  );
}
