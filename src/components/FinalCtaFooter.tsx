"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { UnityMark } from "@/components/UnityLogo";
import { buildStatsHref } from "@/components/UnityProvider";

export function FinalCtaBanner() {
  const router = useRouter();
  const [handleInput, setHandleInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(buildStatsHref(handleInput));
  };

  return (
    <section className="relative overflow-hidden border-t border-[#e8dcff]/[0.09] py-16 sm:py-24">
      {/* Radiant plum-orchid-cyan bottom studio glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 50% 100%, rgba(155, 109, 255, 0.28) 0%, rgba(240, 140, 255, 0.12) 42%, rgba(12, 8, 27, 0) 76%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#d3b8ff]/35 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[680px] px-5 text-center sm:px-8">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-3xl border border-[#e8dcff]/[0.16] bg-[#140e2b]/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_32px_rgba(155,109,255,0.25)]">
          <UnityMark size={28} />
        </div>

        <h2 className="section-display text-[#fcfaff]">
          Find your{" "}
          <span className="vinyl-gradient-text">Unity rank.</span>
        </h2>
        <p className="mx-auto mt-3 max-w-[460px] text-[15px] leading-[1.6] text-[#b4a7d6]">
          Enter your X handle or Ink wallet to check your Proof of Ink rank and activity.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-[490px] flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#b4a7d6]" />
            <input
              type="text"
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              placeholder="Enter @handle or 0x wallet..."
              className="h-[48px] w-full rounded-full border border-[#e8dcff]/[0.16] bg-[#140e2b]/85 pl-11 pr-4 font-mono text-[13px] text-[#fcfaff] placeholder-[#b4a7d6]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] outline-none transition focus:border-[#d3b8ff]/65 focus:bg-[#1a1238]"
            />
          </div>
          <button
            type="submit"
            className="ins-btn-primary inline-flex h-[48px] shrink-0 items-center justify-center gap-2 px-6"
          >
            <span>Check rank</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
