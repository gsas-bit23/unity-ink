"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { UnityMark } from "@/components/UnityLogo";
import { MintButton, MintCountdown } from "@/components/MintStatus";

export function HeroSection() {
  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-16 lg:pb-28 lg:pt-20">
      {/* Dreamy Deep-Amethyst / Orchid / Cyan Studio Glow Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute right-[4%] top-[6%] h-[440px] w-[440px] rounded-full blur-[110px] sm:h-[560px] sm:w-[560px]"
          style={{
            background:
              "radial-gradient(circle, rgba(176, 128, 255, 0.34) 0%, rgba(240, 140, 255, 0.16) 42%, rgba(123, 232, 255, 0.08) 68%, rgba(12, 8, 27, 0) 80%)",
          }}
        />
        <div
          className="absolute -left-24 bottom-[-80px] h-[340px] w-[480px] rounded-full blur-[120px]"
          style={{
            background:
              "radial-gradient(circle, rgba(123, 232, 255, 0.14) 0%, rgba(155, 109, 255, 0.12) 48%, rgba(12, 8, 27, 0) 76%)",
          }}
        />
      </div>

      {/* Foreground Content Grid */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-6">
          {/* Left Friendly Editorial Column */}
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e8dcff]/[0.16] bg-[#140e2b]/80 px-3.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] backdrop-blur-md">
              <UnityMark size={16} />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e6deff]">
                Built on Ink · 3D Vinyl Drops
              </span>
            </div>

            <h1 className="hero-display mt-6 text-[#fcfaff]">
              Strength in{" "}
              <span className="vinyl-gradient-text">Unity.</span>
            </h1>

            <p className="mt-4 max-w-[500px] text-[16px] leading-[1.6] text-[#b4a7d6] sm:text-[18px]">
              1,111 collectible 3D vinyl NFTs on Ink.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 sm:justify-start">
              <MintButton className="w-full sm:w-auto" />

              <Link
                href="/stats"
                className="ins-link-secondary inline-flex items-center gap-1.5 py-2"
              >
                Check your stats
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/collection"
                className="ins-link-secondary inline-flex items-center gap-1.5 py-2 text-[14px]"
              >
                <Sparkles className="h-4 w-4 text-[#d3b8ff]" />
                Explore 1,111 art
              </Link>
            </div>

            <div className="mt-6">
              <MintCountdown />
            </div>
          </div>

          {/* Right: Mascot video blended straight into the page (no card, border, or badges) */}
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-[420px] sm:max-w-[540px] lg:max-w-[600px]">
              {/* Soft ambient purple glow behind the mascot, fading out with no hard edges */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-[12%]"
                style={{
                  background:
                    "radial-gradient(circle closest-side at 50% 52%, rgba(150, 96, 255, 0.30) 0%, rgba(176, 110, 255, 0.18) 38%, rgba(214, 120, 240, 0.08) 62%, rgba(12, 8, 27, 0) 100%)",
                }}
              />

              <video
                src="/hero/unity-mascot-cat.mp4"
                poster="/hero/unity-mascot-poster.webp"
                autoPlay
                loop
                muted
                playsInline
                preload="auto"
                aria-label="Unity water-drop mascot holding a glowing purple ink orb while butterflies flutter around it"
                className="hero-video-blend relative block aspect-square h-auto w-full"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
