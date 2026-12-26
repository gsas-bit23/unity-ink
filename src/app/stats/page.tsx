import React, { Suspense } from "react";
import type { Metadata } from "next";
import { StatsPageClient } from "@/components/StatsPageClient";
import { MintPhasesSection } from "@/components/MintPhasesSection";

export const metadata: Metadata = {
  title: "Stats & Mint — Unity on Ink",
  description:
    "Verify your Proof of Ink X rank and live Ink Mainnet onchain activity. Mint your Stats NFT to unlock the 1,111 Unity collection.",
};

function StatsFallback() {
  return (
    <section className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:px-10">
      <div className="ink-card rounded-[6px] p-8 text-center font-mono text-[12px] text-[#aaa1b7]">
        Loading Unity Stats workspace...
      </div>
    </section>
  );
}

export default function StatsPage() {
  return (
    <>
    <Suspense fallback={<StatsFallback />}>
      <StatsPageClient />
    </Suspense>
    <MintPhasesSection checkerId="stats-wl-checker" />
    </>
  );
}
