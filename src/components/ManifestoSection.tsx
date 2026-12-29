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
            1,111 collectible pieces celebrating the strength of the Ink community.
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
            <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#f5f0ff]">1. Check your Ink stats</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#aaa1b7]">
              Look up your Proof of Ink X rank, Ink Score, and live Ink Mainnet transaction history in one combined
              Unity Power Score.
            </p>
          </div>

          <div className="rounded-[12px] border border-[#2e2938] bg-[#1d1925] p-6">
            <Flame className="h-5 w-5 text-[#c5abff]" />
            <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#f5f0ff]">2. Top 5 holder allowlist</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#aaa1b7]">
              Wallets holding any of the Top 5 Ink NFT collections qualify for 1 Phase 1 GTD (Priority FCFS) allowlist
              spot for the 1,111 Collection.
            </p>
          </div>

          <div className="rounded-[12px] border border-[#2e2938] bg-[#1d1925] p-6">
            <Globe2 className="h-5 w-5 text-[#c5abff]" />
            <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-[#f5f0ff]">3. Signal worldwide</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#aaa1b7]">
              1,111 glossy 3D vinyl drops on Ink Mainnet—a lasting banner showing the world how strong the Ink
              community really is.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
