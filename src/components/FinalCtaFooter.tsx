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
    <section className="relative overflow-hidden border-t border-[#f5f0ff]/[0.09] bg-[#0b0611] py-20 sm:py-28">
      {/* Atmospheric obsidian-violet glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 68% 72% at 50% 100%, rgba(148, 103, 254, 0.24) 0%, rgba(76, 33, 156, 0.1) 42%, rgba(11, 6, 17, 0) 76%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#c9afff]/30 to-transparent"
      />

      <div className="relative z-10 mx-auto max-w-[680px] px-5 text-center sm:px-8">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-[8px] border border-[#f5f0ff]/[0.12] bg-[#141219]/90">
          <UnityMark size={26} />
        </div>

        <h2 className="section-display text-[#fcfaff]">
          Find your{" "}
          <span className="text-[#c9afff]">Unity rank.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-[480px] text-[15px] leading-[1.6] text-[#aaa1b7]">
          Look up your Proof of Ink handle or Ink Mainnet wallet to verify your score and mint onchain.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mx-auto mt-8 flex max-w-[480px] flex-col gap-2.5 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa1b7]" />
            <input
              type="text"
              value={handleInput}
              onChange={(e) => setHandleInput(e.target.value)}
              placeholder="Enter @handle or 0x wallet..."
              className="h-[46px] w-full rounded-[4px] border border-[#2e2938] bg-[#141219] pl-10 pr-3.5 font-mono text-[13px] text-[#fcfaff] placeholder-[#aaa1b7]/70 outline-none transition focus:border-[#c9afff]/65"
            />
          </div>
          <button
            type="submit"
            className="ins-btn-primary inline-flex h-[46px] shrink-0 items-center justify-center gap-2 px-6"
          >
            <span>Check rank</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}
