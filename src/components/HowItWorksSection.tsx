import React from "react";
import { Trophy, Activity, FileCheck2, CreditCard, Layers } from "lucide-react";
import { UnityMark } from "@/components/UnityLogo";

const NODES = [
  {
    title: "Proof of Ink",
    subtitle: "X Rank & Score",
    icon: Trophy,
    delayClass: "",
  },
  {
    title: "Ink Mainnet",
    subtitle: "Live Onchain Stats",
    icon: Activity,
    delayClass: "unity-beam-pulse-delay-1",
  },
  {
    title: "Signed Attest",
    subtitle: "Verified Snapshot",
    icon: FileCheck2,
    delayClass: "unity-beam-pulse-delay-2",
  },
  {
    title: "Stats NFT",
    subtitle: "Dynamic Onchain Card",
    icon: CreditCard,
    delayClass: "unity-beam-pulse-delay-3",
  },
  {
    title: "1,111 Unity",
    subtitle: "Gated Collection",
    icon: Layers,
    delayClass: "unity-beam-pulse-delay-4",
  },
] as const;

const BEAM_PATHS = [
  "M 500 10 C 500 84, 100 68, 100 156",
  "M 500 10 C 500 88, 300 72, 300 156",
  "M 500 10 L 500 156",
  "M 500 10 C 500 88, 700 72, 700 156",
  "M 500 10 C 500 84, 900 68, 900 156",
] as const;

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden border-t border-[#f5f0ff]/[0.07] py-20 sm:py-28"
    >
      {/* Centered soft violet spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-24 h-[340px] w-[520px] -translate-x-1/2 rounded-full blur-[90px]"
        style={{
          background:
            "radial-gradient(circle, rgba(148, 103, 254, 0.2) 0%, rgba(201, 175, 255, 0.08) 45%, rgba(12, 11, 16, 0) 74%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        {/* Centered Editorial Heading */}
        <div className="mx-auto max-w-[680px] text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
            Architecture
          </p>
          <h2 className="section-display mt-3 text-[#fcfaff]">
            One community,{" "}
            <span className="text-[#c9afff]">connected on Ink.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-[1.65] text-[#aaa1b7] sm:text-[16px]">
            Your offchain voice and onchain footprint converge into a single cryptographically signed
            pass—unlocking permanent membership in the 1,111 Unity collection.
          </p>
        </div>

        {/* Central Glowing Emblem Pedestal */}
        <div className="mt-12 flex flex-col items-center">
          <div className="relative flex h-[76px] w-[76px] items-center justify-center rounded-[12px] border border-[#c9afff]/35 bg-[#141219] shadow-[0_0_40px_rgba(148,103,254,0.28)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-[16px] bg-[#c9afff]/10 blur-xl"
            />
            <UnityMark size={40} className="relative z-10" />
          </div>

          {/* 5 Curved Animated SVG Energy Beams (Desktop / Tablet) */}
          <div className="relative hidden w-full max-w-[1000px] md:block" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1000 166"
              fill="none"
              className="block h-[156px] w-full"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="unity-beam-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#fcfaff" stopOpacity="0.95" />
                  <stop offset="45%" stopColor="#c9afff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#9467fe" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {/* Base hairline conduits */}
              {BEAM_PATHS.map((d, idx) => (
                <path
                  key={`base-${idx}`}
                  d={d}
                  stroke="#f5f0ff"
                  strokeOpacity="0.11"
                  strokeWidth="1.25"
                />
              ))}

              {/* Animated luminous lavender energy pulses */}
              {BEAM_PATHS.map((d, idx) => (
                <path
                  key={`pulse-${idx}`}
                  d={d}
                  stroke="url(#unity-beam-grad)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className={`unity-beam-pulse ${NODES[idx].delayClass}`}
                />
              ))}

              {/* Origin + terminal glowing pins */}
              <circle cx="500" cy="10" r="3.5" fill="#c9afff" />
              {[100, 300, 500, 700, 900].map((cx) => (
                <circle key={cx} cx={cx} cy="156" r="3" fill="#c9afff" fillOpacity="0.75" />
              ))}
            </svg>
          </div>

          {/* Mobile Vertical Connector */}
          <div
            aria-hidden="true"
            className="h-8 w-px bg-gradient-to-b from-[#c9afff]/60 to-[#f5f0ff]/10 md:hidden"
          />

          {/* 5 Clean Icon Tiles */}
          <div className="grid w-full max-w-[1000px] grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-5 md:gap-4">
            {NODES.map(({ title, subtitle, icon: Icon }, idx) => (
              <div
                key={title}
                className="ink-card group flex flex-row items-center gap-3.5 rounded-[6px] p-4 text-left transition hover:border-[#c9afff]/40 hover:bg-[#191622] md:flex-col md:items-center md:p-5 md:text-center"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[4px] border border-[#f5f0ff]/[0.11] bg-[#0c0b10] text-[#c9afff] transition group-hover:border-[#c9afff]/45 group-hover:bg-[#231b32]">
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 md:justify-center">
                    <span className="font-mono text-[10px] text-[#aaa1b7]">0{idx + 1}</span>
                    <h3 className="truncate text-[14px] font-medium tracking-[-0.015em] text-[#fcfaff]">
                      {title}
                    </h3>
                  </div>
                  <p className="mt-1 text-[12px] text-[#aaa1b7]">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
