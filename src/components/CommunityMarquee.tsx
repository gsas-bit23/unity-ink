"use client";

import React, { useEffect, useState } from "react";
import type { XBoardEntry } from "@/lib/x-data";

interface CommunityMarqueeProps {
  onSelectHandle: (handle: string) => void;
}

export function CommunityMarquee({ onSelectHandle }: CommunityMarqueeProps) {
  const [creators, setCreators] = useState<XBoardEntry[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/leaderboard?tab=ink&page=1&limit=20")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        if (!cancelled && res && Array.isArray(res.items)) {
          setCreators(res.items);
        }
      })
      .catch(() => {
        // Leave empty if API unavailable; never fabricate handles
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleClick = (handle: string) => {
    onSelectHandle(handle);
    document.getElementById("lookup")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      aria-label="Top Proof of Ink contributors"
      className="unity-marquee-container relative overflow-hidden border-y border-[#f5f0ff]/[0.09] bg-[#0f0e14] py-3.5"
    >
      {/* Left & right atmospheric edge fades */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0f0e14] to-transparent sm:w-28"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0f0e14] to-transparent sm:w-28"
      />

      {creators.length > 0 ? (
        <div className="unity-marquee-track items-center">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1 ? true : undefined}
              className="flex shrink-0 items-center"
            >
              {creators.map((c) => (
                <React.Fragment key={`${dup}-${c.rank}-${c.handle}`}>
                  <button
                    type="button"
                    tabIndex={dup === 1 ? -1 : 0}
                    onClick={() => handleClick(c.handle)}
                    className="group inline-flex items-center gap-2 px-4 py-0.5 text-[13px] transition hover:text-[#fcfaff] focus:outline-none"
                  >
                    <span className="font-medium text-[#e2dce9] transition-colors group-hover:text-[#fcfaff]">
                      @{c.handle}
                    </span>
                    <span className="font-mono text-[11px] text-[#c9afff]">#{c.rank}</span>
                  </button>
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 shrink-0 rounded-full bg-[#c9afff]/55"
                  />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center py-0.5 font-mono text-[11px] tracking-wide text-[#aaa1b7]">
          Loading Proof of Ink contributors...
        </div>
      )}
    </div>
  );
}
