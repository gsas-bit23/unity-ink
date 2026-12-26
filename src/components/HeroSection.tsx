"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { UnityMark } from "@/components/UnityLogo";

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
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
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
              Verify your Proof of Ink rank and onchain activity, mint your Stats NFT, and unlock the 1,111 collectible 3D vinyl water-drop collection.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/stats"
                className="ins-btn-primary inline-flex items-center gap-2 px-6 py-3.5"
              >
                Check your stats
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/collection"
                className="ins-btn-raised inline-flex items-center gap-2 px-5 py-3.5 text-[14px]"
              >
                <Sparkles className="h-4 w-4 text-[#d3b8ff]" />
                Explore 1,111 art
              </Link>
            </div>
          </div>

          {/* Right: Featured Glossy 3D Vinyl Studio Stage with Looping Cat-Play Video */}
          <div className="flex justify-center lg:col-span-6 lg:justify-end">
            <div className="relative w-full max-w-[440px] sm:max-w-[470px]">
              {/* Radiant studio halo behind the vinyl stage */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-6 rounded-[44px] blur-3xl"
                style={{
                  background:
                    "radial-gradient(circle at 50% 45%, rgba(186, 132, 255, 0.36) 0%, rgba(240, 140, 255, 0.2) 45%, rgba(123, 232, 255, 0.14) 72%, rgba(12, 8, 27, 0) 100%)",
                }}
              />

              {/* Plush Rounded-3xl Glossy Vinyl Stage */}
              <div className="vinyl-stage group relative rounded-3xl p-2.5 transition-transform duration-500 hover:-translate-y-1 sm:p-3">
                {/* Glossy top-edge inner sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
                />

                {/* Seamless 3D Vinyl Character Animation */}
                <div className="relative aspect-square w-full overflow-hidden rounded-[20px] bg-[#0c081b]">
                  <video
                    src="/hero/unity-mascot-cat.mp4"
                    poster="/hero/unity-mascot-poster.webp"
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    aria-label="Unity 3D vinyl water-drop mascot playfully swatting at a glowing neon ink spark like a cat"
                    className="block h-full w-full object-cover"
                  />

                  {/* Subtle top-left floating pill badge */}
                  <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#e8dcff]/25 bg-[#140e2b]/75 px-3 py-1 text-[11px] font-semibold text-[#fcfaff] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-md">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7be8ff] shadow-[0_0_8px_#7be8ff]" />
                    <span>Live on Ink</span>
                  </div>

                  {/* Subtle bottom-right floating pill badge */}
                  <div className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full border border-[#e8dcff]/25 bg-[#140e2b]/80 px-3 py-1 font-mono text-[11px] font-medium text-[#e6deff] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)] backdrop-blur-md">
                    <Sparkles className="h-3 w-3 text-[#f08cff]" />
                    <span>1,111 Unique Vinyl Drops</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
