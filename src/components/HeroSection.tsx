"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { UnityCrystalHero, UnityMark } from "@/components/UnityLogo";

export function HeroSection() {
  return (
    <section
      className="relative overflow-hidden bg-[#0b0611] pb-16 pt-12 sm:pb-24 sm:pt-20 lg:pb-28 lg:pt-24"
    >
      {/* Pure SVG Atmospheric Obsidian-Violet Horizon Landscape */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 1440 680"
          preserveAspectRatio="xMidYMax slice"
          className="h-full w-full"
        >
          <defs>
            <radialGradient id="hero-sky-glow" cx="68%" cy="56%" r="55%">
              <stop offset="0%" stopColor="#9467fe" stopOpacity="0.28" />
              <stop offset="38%" stopColor="#4c219c" stopOpacity="0.14" />
              <stop offset="78%" stopColor="#0b0611" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="hero-horizon-bloom" cx="66%" cy="77%" r="42%">
              <stop offset="0%" stopColor="#c9afff" stopOpacity="0.32" />
              <stop offset="45%" stopColor="#7c4dff" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#0b0611" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hero-water-fade" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#170d2b" stopOpacity="0.92" />
              <stop offset="42%" stopColor="#0d0718" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#0b0611" stopOpacity="1" />
            </linearGradient>
            <linearGradient id="hero-ridge-far" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#1b1033" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#0d0717" stopOpacity="0.98" />
            </linearGradient>
            <linearGradient id="hero-ridge-near" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#120a21" stopOpacity="0.96" />
              <stop offset="100%" stopColor="#090510" stopOpacity="1" />
            </linearGradient>
          </defs>

          {/* Deep obsidian canvas + ambient sky luminescence */}
          <rect width="1440" height="680" fill="#0b0611" />
          <rect width="1440" height="680" fill="url(#hero-sky-glow)" />

          {/* Ambient starfield */}
          <g fill="#fcfaff">
            <circle cx="118" cy="96" r="1" opacity="0.45" />
            <circle cx="234" cy="64" r="1.2" opacity="0.3" />
            <circle cx="380" cy="128" r="0.9" opacity="0.4" />
            <circle cx="520" cy="72" r="1.1" opacity="0.35" />
            <circle cx="645" cy="140" r="0.9" opacity="0.28" />
            <circle cx="790" cy="58" r="1.3" opacity="0.5" />
            <circle cx="912" cy="112" r="1" opacity="0.35" />
            <circle cx="1065" cy="76" r="1.4" opacity="0.55" />
            <circle cx="1194" cy="134" r="1" opacity="0.4" />
            <circle cx="1328" cy="84" r="1.2" opacity="0.45" />
            <circle cx="164" cy="218" r="0.8" opacity="0.25" />
            <circle cx="448" cy="244" r="1" opacity="0.3" />
            <circle cx="842" cy="198" r="1.1" opacity="0.35" />
            <circle cx="1276" cy="208" r="0.9" opacity="0.3" />
            <circle cx="1392" cy="166" r="1.1" opacity="0.35" />
            <circle cx="712" cy="92" r="1.5" fill="#c9afff" opacity="0.6" />
            <circle cx="1142" cy="62" r="1.4" fill="#c9afff" opacity="0.5" />
            <circle cx="295" cy="162" r="1.3" fill="#c9afff" opacity="0.4" />
          </g>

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

            <p className="mt-5 max-w-[540px] text-[16px] leading-[1.6] text-[#aaa1b7] sm:text-[18px]">
              Verify your Proof of Ink rank and onchain activity. Mint your Stats NFT to unlock the
              1,111-supply Unity collection.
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
                href="/collection"
                className="ins-link-secondary inline-flex items-center gap-1.5"
              >
                Explore 1,111 collection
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
