"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import type { XBoardEntry } from "@/lib/x-data";

export function CommunityMarquee() {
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

  return (
    <div
      aria-label="Top Proof of Ink contributors"
      className="unity-marquee-container relative overflow-hidden border-y border-[#e8dcff]/[0.1] bg-[#140e2b]/75 py-3.5 backdrop-blur-md"
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 6%, black 94%, transparent)",
      }}
    >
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
                  <Link
                    href={`/stats?handle=${encodeURIComponent(c.handle)}`}
                    tabIndex={dup === 1 ? -1 : 0}
                    className="group inline-flex items-center gap-2 rounded-full px-4 py-1 text-[13px] transition hover:bg-[#1e163c]/80 hover:text-[#fcfaff] focus:outline-none"
                  >
                    <span className="font-semibold text-[#e6deff] transition-colors group-hover:text-[#fcfaff]">
                      @{c.handle}
                    </span>
                    <span className="font-mono text-[11px] text-[#d3b8ff]">#{c.rank}</span>
                  </Link>
                  <span
                    aria-hidden="true"
                    className="mx-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#f08cff]/60"
                  />
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      ) : (
        <div className="flex items-center justify-center py-0.5 font-mono text-[11px] tracking-wide text-[#b4a7d6]">
          Loading Proof of Ink contributors...
        </div>
      )}
    </div>
  );
}
