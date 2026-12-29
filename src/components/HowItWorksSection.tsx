import React from "react";
import { Trophy, Activity, FileCheck2, ShieldCheck, Layers } from "lucide-react";
import { UnityMark } from "@/components/UnityLogo";

const NODES = [
  {
    title: "Proof of Ink",
    subtitle: "X Rank",
    icon: Trophy,
    delayClass: "",
  },
  {
    title: "Ink Mainnet",
    subtitle: "Wallet Activity",
    icon: Activity,
    delayClass: "unity-beam-pulse-delay-1",
  },
  {
    title: "Unity Score",
    subtitle: "Power & Tier",
    icon: FileCheck2,
    delayClass: "unity-beam-pulse-delay-2",
  },
  {
    title: "Top 5 Holders",
    subtitle: "WL Eligibility",
    icon: ShieldCheck,
    delayClass: "unity-beam-pulse-delay-3",
  },
  {
    title: "1,111 Unity",
    subtitle: "Ink Mainnet Drop",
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
    <section className="relative overflow-hidden border-t border-[#e8dcff]/[0.08] py-16 sm:py-22">
      {/* Centered soft lavender/orchid studio spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-20 h-[320px] w-[520px] -translate-x-1/2 rounded-full blur-[100px]"
        style={{
          background:
            "radial-gradient(circle, rgba(155, 109, 255, 0.22) 0%, rgba(240, 140, 255, 0.1) 46%, rgba(12, 8, 27, 0) 76%)",
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        {/* Centered Heading */}
        <div className="mx-auto max-w-[640px] text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#d3b8ff]">
            How Unity Works
          </p>
          <h2 className="section-display mt-3 text-[#fcfaff]">
            One community,{" "}
            <span className="vinyl-gradient-text">connected on Ink.</span>
          </h2>
        </div>

        {/* Central Glowing Plush Emblem Pedestal */}
        <div className="mt-10 flex flex-col items-center">
          <div className="relative flex h-[80px] w-[80px] items-center justify-center rounded-3xl border border-[#d3b8ff]/40 bg-[#140e2b] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_0_44px_rgba(155,109,255,0.34)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-3 rounded-3xl bg-[#d3b8ff]/15 blur-xl"
            />
            <UnityMark size={42} className="relative z-10" />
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
                  <stop offset="45%" stopColor="#f08cff" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="#7be8ff" stopOpacity="0.45" />
                </linearGradient>
              </defs>

              {BEAM_PATHS.map((d, idx) => (
                <path
                  key={`base-${idx}`}
                  d={d}
                  stroke="#e8dcff"
                  strokeOpacity="0.14"
                  strokeWidth="1.5"
                />
              ))}

              {BEAM_PATHS.map((d, idx) => (
                <path
                  key={`pulse-${idx}`}
                  d={d}
                  stroke="url(#unity-beam-grad)"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  className={`unity-beam-pulse ${NODES[idx].delayClass}`}
                />
              ))}

              <circle cx="500" cy="10" r="4" fill="#d3b8ff" />
              {[100, 300, 500, 700, 900].map((cx) => (
                <circle key={cx} cx={cx} cy="156" r="3.5" fill="#7be8ff" fillOpacity="0.85" />
              ))}
            </svg>
          </div>

          {/* Mobile Vertical Connector */}
          <div
            aria-hidden="true"
            className="h-8 w-px bg-gradient-to-b from-[#d3b8ff]/60 to-[#e8dcff]/10 md:hidden"
          />

          {/* 5 Plush Glass-Vinyl Icon Tiles */}
          <div className="grid w-full max-w-[1000px] grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-5 md:gap-4">
            {NODES.map(({ title, subtitle, icon: Icon }, idx) => (
              <div
                key={title}
                className="ink-card group flex flex-row items-center gap-3.5 rounded-3xl p-4 text-left transition-all duration-300 hover:-translate-y-1 hover:border-[#d3b8ff]/45 md:flex-col md:items-center md:p-5 md:text-center"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#e8dcff]/[0.14] bg-[#0c081b]/80 text-[#d3b8ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.14)] transition group-hover:scale-105 group-hover:border-[#d3b8ff]/50 group-hover:bg-[#271c4a]">
                  <Icon className="h-[18px] w-[18px]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 md:justify-center">
                    <span className="font-mono text-[10px] text-[#b4a7d6]">0{idx + 1}</span>
                    <h3 className="truncate text-[14px] font-semibold tracking-[-0.015em] text-[#fcfaff]">
                      {title}
                    </h3>
                  </div>
                  <p className="mt-1 text-[12px] text-[#b4a7d6]">{subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
