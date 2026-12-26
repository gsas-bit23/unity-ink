"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { useUnity } from "@/components/UnityProvider";

interface CollectionShowcaseProps {
  variant?: "preview" | "hero";
}

export function CollectionShowcase({ variant = "preview" }: CollectionShowcaseProps) {
  const {
    contractsDeployed,
    unityTotalMinted,
    effectiveHasStats,
    effectiveHasUnity,
    simUnityMinted,
  } = useUnity();

  const cards = useMemo(() => {
    // Real rendered 3D vinyl PFPs (640x640 WebP). Tiers match the token metadata.
    return [
      { tokenId: 267, tier: "Builder", label: "Builder · #267", src: "/collection/267.webp" },
      { tokenId: 817, tier: "Genesis", label: "Genesis · #817", src: "/collection/817.webp" },
      { tokenId: 3, tier: "Architect", label: "Architect · #003", src: "/collection/3.webp" },
    ];
  }, []);

  const mintedCount = contractsDeployed
    ? unityTotalMinted
    : simUnityMinted
      ? 1
      : 0;
  const pct = Math.min(100, (mintedCount / 1111) * 100);
  const isHero = variant === "hero";

  return (
    <section
      className={
        isHero
          ? "pt-10 pb-8 sm:pt-14 sm:pb-12"
          : "border-t border-[#e8dcff]/[0.08] py-16 sm:py-24"
      }
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: 3 Fanned Plush Glossy Vinyl NFT Cards */}
          <div className="relative flex min-h-[300px] items-center justify-center sm:min-h-[380px] lg:col-span-6">
            {/* Soft radiant amethyst/orchid/cyan studio backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[78px] sm:h-[360px] sm:w-[360px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(211, 184, 255, 0.28) 0%, rgba(240, 140, 255, 0.16) 44%, rgba(123, 232, 255, 0.1) 68%, rgba(12, 8, 27, 0) 80%)",
              }}
            />

            <div className="relative flex w-full max-w-[470px] items-center justify-center py-6">
              {/* Left Card — Builder */}
              <div className="group relative z-10 -mr-12 w-[126px] -rotate-[10deg] translate-y-4 rounded-3xl border border-[#e8dcff]/[0.18] bg-[#140e2b]/90 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_22px_50px_rgba(7,3,22,0.75)] transition-all duration-300 hover:z-30 hover:-translate-y-2 hover:-rotate-[5deg] hover:border-[#d3b8ff]/55 sm:-mr-16 sm:w-[198px]">
                <div className="overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cards[0].src} alt={cards[0].label} className="block h-auto w-full" />
                </div>
                <div className="mt-2 flex items-center justify-between px-1.5 font-mono text-[10px] text-[#b4a7d6]">
                  <span>{cards[0].tier}</span>
                  <span className="text-[#d3b8ff]">#267</span>
                </div>
              </div>

              {/* Center Hero Card — Genesis */}
              <div className="group relative z-20 w-[152px] -translate-y-2 rounded-3xl border border-[#d3b8ff]/45 bg-[#140e2b]/95 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_28px_72px_rgba(155,109,255,0.34)] transition-all duration-300 hover:-translate-y-5 hover:border-[#d3b8ff]/80 sm:w-[228px]">
                <div className="overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cards[1].src} alt={cards[1].label} className="block h-auto w-full" />
                </div>
                <div className="mt-2.5 flex items-center justify-between px-1.5 font-mono text-[10px] text-[#e6deff]">
                  <span>{cards[1].tier}</span>
                  <span className="text-[#7be8ff]">#817</span>
                </div>
              </div>

              {/* Right Card — Architect */}
              <div className="group relative z-10 -ml-12 w-[126px] rotate-[10deg] translate-y-4 rounded-3xl border border-[#e8dcff]/[0.18] bg-[#140e2b]/90 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_22px_50px_rgba(7,3,22,0.75)] transition-all duration-300 hover:z-30 hover:-translate-y-2 hover:rotate-[5deg] hover:border-[#d3b8ff]/55 sm:-ml-16 sm:w-[198px]">
                <div className="overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cards[2].src} alt={cards[2].label} className="block h-auto w-full" />
                </div>
                <div className="mt-2 flex items-center justify-between px-1.5 font-mono text-[10px] text-[#b4a7d6]">
                  <span>{cards[2].tier}</span>
                  <span className="text-[#f08cff]">#003</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Copy + Live Supply Bar + Primary CTA */}
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#d3b8ff]">
              1,111 Onchain Supply
            </p>
            {isHero ? (
              <h1 className="hero-display mt-3 text-[#fcfaff]">
                One collection for{" "}
                <span className="vinyl-gradient-text">the Ink community.</span>
              </h1>
            ) : (
              <h2 className="section-display mt-3 text-[#fcfaff]">
                One collection for{" "}
                <span className="vinyl-gradient-text">the Ink community.</span>
              </h2>
            )}

            <p className="mt-4 max-w-[480px] text-[15px] leading-[1.6] text-[#b4a7d6] sm:text-[16px]">
              1,111 glossy 3D vinyl drops, 1 per wallet—exclusively for Stats NFT holders.
            </p>

            {/* Live Supply Metric Card */}
            <div className="ink-card mt-7 max-w-[480px] rounded-3xl p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="flex items-center gap-2 font-semibold text-[#e6deff]">
                  <ShieldCheck className="h-4 w-4 text-[#d3b8ff]" />
                  Live Collection Supply
                </span>
                <span className="font-mono text-[13px] text-[#fcfaff]">
                  <strong className="font-semibold text-[#d3b8ff]">{mintedCount.toLocaleString()}</strong> / 1,111 minted
                </span>
              </div>

              <div className="mt-3.5 h-[8px] w-full overflow-hidden rounded-full bg-[#0c081b]/80 p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#9b6dff] via-[#f08cff] to-[#7be8ff] transition-all duration-500"
                  style={{ width: `${Math.max(mintedCount > 0 ? 2 : 0, pct)}%` }}
                />
              </div>

              <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[#b4a7d6]">
                <span>Gate: Stats NFT balance &gt; 0</span>
                <span>1 per wallet</span>
              </div>
            </div>

            {isHero ? (
              <div className="mt-5">
                <Link href="/docs" className="ins-link-secondary inline-flex items-center gap-1.5">
                  How tiers &amp; gating work
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ) : (
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/collection"
                  className="ins-btn-primary inline-flex items-center gap-2 px-6 py-3.5"
                >
                  {effectiveHasUnity
                    ? "View your Unity NFT"
                    : effectiveHasStats
                      ? "Mint Unity NFT"
                      : "Explore 1,111 Collection"}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link href="/leaderboard" className="ins-link-secondary px-2 py-2">
                  Browse leaderboard
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
