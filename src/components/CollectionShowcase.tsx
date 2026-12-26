"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { buildUnityCollectionSvg } from "@/lib/svg-preview";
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
    const specs = [
      { tokenId: 404, tier: "Builder", xHandle: "inkbuilder", label: "Builder · #404" },
      { tokenId: 1, tier: "Genesis", xHandle: "unitygenesis", label: "Genesis · #001" },
      { tokenId: 777, tier: "Architect", xHandle: "inkarchitect", label: "Architect · #777" },
    ];
    return specs.map((s) => ({
      ...s,
      src: `data:image/svg+xml;utf8,${encodeURIComponent(
        buildUnityCollectionSvg({ tokenId: s.tokenId, tier: s.tier, xHandle: s.xHandle })
      )}`,
    }));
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
          : "border-t border-[#f5f0ff]/[0.07] py-16 sm:py-24"
      }
    >
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left: 3 Fanned Angled Holographic Unity NFT Cards */}
          <div className="relative flex min-h-[290px] items-center justify-center sm:min-h-[370px] lg:col-span-6">
            {/* Soft violet ambient radial backlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[68px] sm:h-[340px] sm:w-[340px]"
              style={{
                background:
                  "radial-gradient(circle, rgba(201, 175, 255, 0.25) 0%, rgba(148, 103, 254, 0.14) 48%, rgba(12, 11, 16, 0) 76%)",
              }}
            />

            <div className="relative flex w-full max-w-[460px] items-center justify-center py-6">
              {/* Left Card — Builder */}
              <div className="group relative z-10 -mr-12 w-[124px] -rotate-[10deg] translate-y-4 rounded-[10px] border border-[#f5f0ff]/[0.14] bg-[#141219] p-1.5 shadow-[0_20px_50px_rgba(7,3,18,0.75)] transition-all duration-300 hover:z-30 hover:-translate-y-2 hover:-rotate-[6deg] hover:border-[#c9afff]/45 sm:-mr-16 sm:w-[196px]">
                <div className="overflow-hidden rounded-[6px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cards[0].src} alt={cards[0].label} className="block h-auto w-full" />
                </div>
                <div className="mt-1.5 flex items-center justify-between px-1 font-mono text-[10px] text-[#aaa1b7]">
                  <span>{cards[0].tier}</span>
                  <span className="text-[#c9afff]">#404</span>
                </div>
              </div>

              {/* Center Hero Card — Genesis */}
              <div className="group relative z-20 w-[148px] -translate-y-2 rounded-[10px] border border-[#c9afff]/40 bg-[#141219] p-2 shadow-[0_28px_70px_rgba(113,50,245,0.28)] transition-all duration-300 hover:-translate-y-5 hover:border-[#c9afff]/75 sm:w-[224px]">
                <div className="overflow-hidden rounded-[6px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cards[1].src} alt={cards[1].label} className="block h-auto w-full" />
                </div>
                <div className="mt-2 flex items-center justify-between px-1 font-mono text-[10px] text-[#e2dce9]">
                  <span>{cards[1].tier}</span>
                  <span className="text-[#c9afff]">#001</span>
                </div>
              </div>

              {/* Right Card — Architect */}
              <div className="group relative z-10 -ml-12 w-[124px] rotate-[10deg] translate-y-4 rounded-[10px] border border-[#f5f0ff]/[0.14] bg-[#141219] p-1.5 shadow-[0_20px_50px_rgba(7,3,18,0.75)] transition-all duration-300 hover:z-30 hover:-translate-y-2 hover:rotate-[6deg] hover:border-[#c9afff]/45 sm:-ml-16 sm:w-[196px]">
                <div className="overflow-hidden rounded-[6px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={cards[2].src} alt={cards[2].label} className="block h-auto w-full" />
                </div>
                <div className="mt-1.5 flex items-center justify-between px-1 font-mono text-[10px] text-[#aaa1b7]">
                  <span>{cards[2].tier}</span>
                  <span className="text-[#c9afff]">#777</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Editorial Copy + Live Supply Bar + Primary CTA */}
          <div className="lg:col-span-6">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
              1,111 Onchain Supply
            </p>
            {isHero ? (
              <h1 className="hero-display mt-3 text-[#fcfaff]">
                One collection for{" "}
                <span className="text-[#c9afff]">the Ink community.</span>
              </h1>
            ) : (
              <h2 className="section-display mt-3 text-[#fcfaff]">
                One collection for{" "}
                <span className="text-[#c9afff]">the Ink community.</span>
              </h2>
            )}

            <p className="mt-4 max-w-[480px] text-[15px] leading-[1.6] text-[#aaa1b7] sm:text-[16px]">
              1,111 onchain pieces, 1 per wallet—exclusively for Stats NFT holders.
            </p>

            {/* Live Supply Metric Card */}
            <div className="ink-card mt-7 max-w-[480px] rounded-[6px] p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <span className="flex items-center gap-2 font-medium text-[#e2dce9]">
                  <ShieldCheck className="h-4 w-4 text-[#c9afff]" />
                  Live Collection Supply
                </span>
                <span className="font-mono text-[13px] text-[#fcfaff]">
                  <strong className="font-medium text-[#c9afff]">{mintedCount.toLocaleString()}</strong> / 1,111 minted
                </span>
              </div>

              <div className="mt-3 h-[6px] w-full overflow-hidden rounded-full bg-[#1d1925]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#9467fe] to-[#c9afff] transition-all duration-500"
                  style={{ width: `${Math.max(mintedCount > 0 ? 2 : 0, pct)}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[#aaa1b7]">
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
              <div className="mt-7 flex flex-wrap items-center gap-5">
                <Link
                  href="/collection"
                  className="ins-btn-primary inline-flex items-center gap-2 px-6 py-3"
                >
                  {effectiveHasUnity
                    ? "View your Unity NFT"
                    : effectiveHasStats
                      ? "Mint Unity NFT"
                      : "Explore 1,111 Collection"}
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <Link href="/leaderboard" className="ins-link-secondary">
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
