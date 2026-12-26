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
    <header className="sticky top-0 z-40 border-b border-[#7132F5]/20 bg-[#07060d]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7132F5] to-[#9B6BFF] shadow-lg shadow-[#7132F5]/30">
            <span className="font-mono text-sm font-bold text-white">U</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-wider text-white">UNITY</span>
              <span className="rounded-full border border-[#7132F5]/40 bg-[#7132F5]/15 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#C4A6FF]">
                1,111
              </span>
            </div>
            <p className="font-mono text-[10px] tracking-widest text-zinc-400">{IS_SEPOLIA_MINT ? "MINT: INK SEPOLIA // 763373" : "INK MAINNET // 57073"}</p>
          </div>
        </a>

        <nav className="hidden items-center gap-7 text-sm text-zinc-300 md:flex">
          <a href="#lookup" className="transition hover:text-white">
            Stats &amp; Mint
          </a>
          <a href="#leaderboard" className="transition hover:text-white">
            Leaderboard
          </a>
          <a href="#manifesto" className="transition hover:text-white">
            Manifesto
          </a>
          <a
            href={INK_MAINNET.blockExplorerUrls[0]}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-zinc-400 transition hover:text-[#9B6BFF]"
          >
            Explorer <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          {connectedAddress && !isInk && (
            <button
              onClick={onSwitchInk}
              className="rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 py-2 font-mono text-xs font-medium text-amber-200 transition hover:bg-amber-500/25"
            >
              {IS_SEPOLIA_MINT ? "Switch to Ink Sepolia" : "Switch to Ink"}
            </button>
          )}

          {connectedAddress ? (
            <div className="flex items-center gap-2 rounded-xl border border-[#7132F5]/40 bg-[#140E26] px-3.5 py-2">
              <span
                className={`h-2 w-2 rounded-full ${isInk ? "bg-emerald-400 shadow-[0_0_8px_#34d399]" : "bg-amber-400"}`}
              />
              <span className="font-mono text-xs font-medium text-zinc-100">{shortAddr(connectedAddress)}</span>
              {isInk && <ShieldCheck className="h-3.5 w-3.5 text-[#9B6BFF]" />}
            </div>
          ) : (
            <button
              onClick={onConnect}
              disabled={connecting}
              className="ink-glow-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-60"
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
