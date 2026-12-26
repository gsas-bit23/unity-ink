import React from "react";
import { Shield, Flame, Globe2 } from "lucide-react";

export function ManifestoSection() {
  return (
    <section id="manifesto" className="mx-auto max-w-[1376px] px-5 py-20 sm:px-8">
      <div className="ink-card relative overflow-hidden rounded-[20px] p-8 sm:p-12">
        <div className="relative max-w-3xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
            The Unity Manifesto
          </span>
          <h2 className="mt-3 text-[clamp(28px,3vw,44px)] font-medium leading-[1.08] tracking-[-0.035em] text-[#f5f0ff]">
            1,111 onchain artifacts proving the strength of the Ink community.
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#aaa1b7]">
            Chains don&apos;t win on throughput alone—they win on the people who show up every day, build in public,
            transact onchain, and push the culture forward. <strong className="font-medium text-[#f5f0ff]">Unity</strong> brings both
            halves of your Ink identity together: your voice across X and your footprint on Ink Mainnet.
          </p>
        </div>

        <div className="relative mt-12 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-[12px] border border-[#2e2938] bg-[#1d1925] p-6">
            <Shield className="h-5 w-5 text-[#c5abff]" />
            <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#f5f0ff]">1. Mint your Stats pass</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#aaa1b7]">
              Lock your X Ink rank, Ink Score, and live Ink Mainnet transaction history into a 100% onchain SVG{" "}
              <span className="font-mono text-[#f5f0ff]">UnityStatsNFT</span>. Update it anytime as your rank climbs.
            </p>
          </div>

          <div className="rounded-[12px] border border-[#2e2938] bg-[#1d1925] p-6">
            <Flame className="h-5 w-5 text-[#c5abff]" />
            <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#f5f0ff]">2. Unlock Unity (1,111)</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#aaa1b7]">
              The <span className="font-mono text-[#f5f0ff]">UnityCollection</span> contract strictly enforces{" "}
              <span className="font-mono text-[#c5abff]">statsNft.balanceOf(msg.sender) &gt; 0</span>. Only real Ink
              community members can mint—capped forever at 1,111.
            </p>
          </div>

          <div className="rounded-[12px] border border-[#2e2938] bg-[#1d1925] p-6">
            <Globe2 className="h-5 w-5 text-[#c5abff]" />
            <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#f5f0ff]">3. Signal worldwide</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#aaa1b7]">
              Every Unity piece carries generative onchain harmonic rings and your origin Unity Tier directly inside
              Ink Mainnet—a permanent banner telling the world how strong Ink really is.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
