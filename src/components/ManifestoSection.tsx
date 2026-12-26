import React from "react";
import { Shield, Flame, Globe2 } from "lucide-react";

export function ManifestoSection() {
  return (
    <section id="manifesto" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="ink-card relative overflow-hidden rounded-3xl p-8 sm:p-12">
        <div className="pointer-events-none absolute -bottom-24 left-1/2 h-64 w-[36rem] -translate-x-1/2 rounded-full bg-[#7132F5]/20 blur-3xl" />

        <div className="relative max-w-3xl">
          <span className="font-mono text-xs uppercase tracking-[0.25em] text-[#9B6BFF]">
            The Unity Manifesto
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            1,111 Onchain Artifacts Proving the Strength of the Ink Community.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-300">
            Chains don&apos;t win on throughput alone—they win on the people who show up every day, build in public,
            transact onchain, and push the culture forward. <strong className="text-white">Unity</strong> brings both
            halves of your Ink identity together: your voice across X and your footprint on Ink Mainnet.
          </p>
        </div>

        <div className="relative mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#08070F]/90 p-6">
            <Shield className="h-6 w-6 text-[#9B6BFF]" />
            <h3 className="mt-4 text-lg font-bold text-white">1. Mint Your Stats Pass</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Lock your X Ink rank, Ink Score, and live Ink Mainnet transaction history into a 100% onchain SVG{" "}
              <span className="font-mono text-zinc-200">UnityStatsNFT</span>. Update it anytime as your rank climbs.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#08070F]/90 p-6">
            <Flame className="h-6 w-6 text-[#9B6BFF]" />
            <h3 className="mt-4 text-lg font-bold text-white">2. Unlock Unity (1,111)</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              The <span className="font-mono text-zinc-200">UnityCollection</span> contract strictly enforces{" "}
              <span className="font-mono text-[#C4A6FF]">statsNft.balanceOf(msg.sender) &gt; 0</span>. Only real Ink
              community members can mint—capped forever at 1,111.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#08070F]/90 p-6">
            <Globe2 className="h-6 w-6 text-[#9B6BFF]" />
            <h3 className="mt-4 text-lg font-bold text-white">3. Signal Worldwide</h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              Every Unity piece carries generative onchain harmonic rings and your origin Unity Tier directly inside
              Ink Mainnet—a permanent banner telling the world how strong Ink really is.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
