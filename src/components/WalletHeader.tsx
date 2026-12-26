"use client";

import React from "react";
import { Wallet, ShieldCheck, ArrowUpRight } from "lucide-react";
import { INK_MAINNET, IS_SEPOLIA_MINT, MINT_CHAIN } from "@/lib/contracts";

interface WalletHeaderProps {
  connectedAddress: string | null;
  chainId: number | null;
  connecting: boolean;
  onConnect: () => void;
  onSwitchInk: () => void;
}

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function WalletHeader({
  connectedAddress,
  chainId,
  connecting,
  onConnect,
  onSwitchInk,
}: WalletHeaderProps) {
  const isInk = chainId === MINT_CHAIN.id;

  return (
    <header className="sticky top-0 z-40 border-b border-[#2e2938] bg-[#0c0b10]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[65px] max-w-[1376px] items-center justify-between px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#2e2938] bg-[#1d1925]">
            <span className="text-sm font-medium text-[#c9afff]">U</span>
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-medium tracking-[-0.02em] text-[#f5f0ff]">Unity</span>
              <span className="rounded-[6px] border border-[#2e2938] px-1.5 py-0.5 font-mono text-[10px] tracking-wide text-[#aaa1b7]">
                1,111
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-wide text-[#aaa1b7]">
              {IS_SEPOLIA_MINT ? "Ink Sepolia · 763373" : "Ink Mainnet · 57073"}
            </p>
          </div>
        </a>

        <nav className="hidden items-center gap-7 text-[14px] text-[#aaa1b7] md:flex">
          <a href="#lookup" className="transition hover:text-[#f5f0ff]">
            Stats &amp; Mint
          </a>
          <a href="#leaderboard" className="transition hover:text-[#f5f0ff]">
            Leaderboard
          </a>
          <a href="#manifesto" className="transition hover:text-[#f5f0ff]">
            Manifesto
          </a>
          <a
            href={INK_MAINNET.blockExplorerUrls[0]}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 transition hover:text-[#c5abff]"
          >
            Explorer <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>

        <div className="flex items-center gap-2">
          {connectedAddress && !isInk && (
            <button
              onClick={onSwitchInk}
              className="rounded-[8px] border border-[#8e73b9] bg-[#231b32] px-3 py-2 text-xs font-medium text-[#f5f0ff] transition hover:bg-[#211b2c]"
            >
              {IS_SEPOLIA_MINT ? "Switch to Ink Sepolia" : "Switch to Ink"}
            </button>
          )}

          {connectedAddress ? (
            <div className="flex items-center gap-2 rounded-[8px] border border-[#2e2938] bg-[#141219] px-3 py-2">
              <span className={`h-1.5 w-1.5 rounded-full ${isInk ? "bg-[#c9afff]" : "bg-amber-300"}`} />
              <span className="font-mono text-xs text-[#f5f0ff]">{shortAddr(connectedAddress)}</span>
              {isInk && <ShieldCheck className="h-3.5 w-3.5 text-[#c5abff]" />}
            </div>
          ) : (
            <button
              onClick={onConnect}
              disabled={connecting}
              className="ink-glow-btn inline-flex items-center gap-2 rounded-[8px] px-3.5 py-2 text-sm font-medium transition disabled:opacity-60"
            >
              <Wallet className="h-4 w-4" />
              {connecting ? "Connecting..." : "Connect Wallet"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
