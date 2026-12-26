"use client";

import React, { useState } from "react";
import { ArrowRight, ArrowUpRight, Search } from "lucide-react";
import {
  INK_MAINNET,
  MINT_CHAIN,
  STATS_NFT_ADDRESS,
  UNITY_NFT_ADDRESS,
} from "@/lib/contracts";
import { UnityMark } from "@/components/UnityLogo";

interface FinalCtaFooterProps {
  onQuickSearch: (query: string) => void;
}

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function FinalCtaFooter({ onQuickSearch }: FinalCtaFooterProps) {
  const [handleInput, setHandleInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = handleInput.trim();
    if (cleaned) {
      onQuickSearch(cleaned);
    }
    document.getElementById("lookup")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      {/* Final Atmospheric CTA Banner */}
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

      {/* Clean Minimal Footer */}
      <footer className="border-t border-[#f5f0ff]/[0.09] bg-[#0c0b10] py-10">
        <div className="mx-auto flex max-w-[1280px] flex-col justify-between gap-6 px-5 sm:px-8 md:flex-row md:items-center lg:px-10">
          <div className="flex items-center gap-3">
            <UnityMark size={22} />
            <div>
              <div className="text-[14px] font-semibold tracking-[-0.02em] text-[#fcfaff]">Unity</div>
              <p className="font-mono text-[11px] text-[#aaa1b7]">
                Ink Mainnet (57073) · Mint Chain: {MINT_CHAIN.name} ({MINT_CHAIN.id})
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[11px] text-[#aaa1b7]">
            <a
              href={INK_MAINNET.blockExplorerUrls[0]}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition hover:text-[#c9afff]"
            >
              Ink Explorer <ArrowUpRight className="h-3 w-3" />
            </a>

            {MINT_CHAIN.id !== INK_MAINNET.id && (
              <a
                href={MINT_CHAIN.blockExplorerUrls[0]}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-[#c9afff]"
              >
                {MINT_CHAIN.name} Explorer <ArrowUpRight className="h-3 w-3" />
              </a>
            )}

            {STATS_NFT_ADDRESS && (
              <a
                href={`${MINT_CHAIN.blockExplorerUrls[0]}/address/${STATS_NFT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-[#c9afff]"
              >
                Stats NFT: {shortAddr(STATS_NFT_ADDRESS)} <ArrowUpRight className="h-3 w-3" />
              </a>
            )}

            {UNITY_NFT_ADDRESS && (
              <a
                href={`${MINT_CHAIN.blockExplorerUrls[0]}/address/${UNITY_NFT_ADDRESS}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-[#c9afff]"
              >
                Unity 1,111: {shortAddr(UNITY_NFT_ADDRESS)} <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </footer>
    </>
  );
}
