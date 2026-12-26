"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UnityCrystalHero, UnityMark } from "@/components/UnityLogo";

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden pb-16 pt-12 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24"
    >
      {/* Pure SVG Atmospheric Obsidian-Violet Horizon Landscape (transparent sky for AmbientStarfield) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="hero-sky-glow" cx="68%" cy="56%" r="55%">
              <stop offset="0%" stopColor="#9467fe" stopOpacity="0.26" />
              <stop offset="38%" stopColor="#4c219c" stopOpacity="0.12" />
              <stop offset="78%" stopColor="#0c0b10" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hero-horizon-bloom" cx="66%" cy="77%" r="42%">
              <stop offset="0%" stopColor="#c9afff" stopOpacity="0.3" />
              <stop offset="45%" stopColor="#7c4dff" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#0c0b10" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hero-water-fade" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#170d2b" stopOpacity="0.72" />
              <stop offset="55%" stopColor="#0d0718" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#0c0b10" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="hero-ridge-far" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1b1033" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#0d0717" stopOpacity="0.82" />
            </linearGradient>
            <linearGradient id="hero-ridge-near" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#120a21" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#090510" stopOpacity="0.86" />
            </linearGradient>
          </defs>

          {/* Ambient sky luminescence */}
          <rect width="1440" height="680" fill="url(#hero-sky-glow)" />

          {/* Horizon violet atmospheric bloom */}
          <ellipse cx="960" cy="520" rx="620" ry="180" fill="url(#hero-horizon-bloom)" />

          {/* Far mountain silhouettes */}
          <path
            d="M0 526 L124 476 L262 496 L418 446 L568 486 L724 432 L878 468 L1042 420 L1186 462 L1328 434 L1440 468 L1440 532 L0 532 Z"
            fill="url(#hero-ridge-far)"
          />

          {/* Near obsidian ridges */}
          <path
            d="M0 532 L96 502 L226 518 L368 484 L512 512 L658 488 L814 514 L982 478 L1132 508 L1284 486 L1440 512 L1440 536 L0 536 Z"
            fill="url(#hero-ridge-near)"
          />

          {/* Stillwater plane below horizon */}
          <rect x="0" y="532" width="1440" height="148" fill="url(#hero-water-fade)" />

          {/* Crisp luminous horizon line */}
          <line
            x1="0"
            y1="532"
            x2="1440"
            y2="532"
            stroke="#c9afff"
            strokeOpacity="0.22"
            strokeWidth="1"
          />

          {/* Shimmering stillwater violet reflections */}
          <g className="unity-water-shimmer">
            <rect x="760" y="544" width="420" height="1.5" rx="1" fill="#c9afff" fillOpacity="0.34" />
            <rect x="820" y="558" width="310" height="1.5" rx="1" fill="#c9afff" fillOpacity="0.24" />
            <rect x="860" y="574" width="230" height="1.5" rx="1" fill="#9467fe" fillOpacity="0.26" />
            <rect x="895" y="592" width="165" height="1.5" rx="1" fill="#c9afff" fillOpacity="0.18" />
            <rect x="920" y="612" width="110" height="1.2" rx="1" fill="#9467fe" fillOpacity="0.16" />
          </g>
        </svg>
      </div>

      {/* Foreground Content Grid */}
      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#f5f0ff]/[0.12] bg-[#141219]/85 px-3 py-1.5 backdrop-blur-sm">
              <UnityMark size={15} />
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#e2dce9]">
                Built on Ink
              </span>
            </div>

            <h1 className="hero-display mt-6 text-[#fcfaff]">
              Strength in{" "}
              <span className="text-[#c9afff]">Unity.</span>
            </h1>

            <p className="mt-4 max-w-[520px] text-[16px] leading-[1.55] text-[#aaa1b7] sm:text-[18px]">
              Verify your Ink rank and activity, mint your Stats NFT, and unlock the 1,111 collection.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Link
                href="/stats"
                className="ins-btn-primary inline-flex items-center gap-2 px-6 py-3"
              >
                Check your stats
                <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/docs"
                className="ins-link-secondary inline-flex items-center gap-1.5"
              >
                Read docs
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {/* Right Sculptural Crystalline Emblem */}
          <div className="flex justify-center lg:col-span-5 lg:justify-end">
            <UnityCrystalHero />
          </div>
        </div>
      </div>
    </section>
  );
}
