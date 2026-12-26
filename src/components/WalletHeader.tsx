"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Wallet,
  Search,
  Sparkles,
  Fingerprint,
  Layers,
  Trophy,
  BookOpen,
  ArrowUpRight,
  AlertTriangle,
} from "lucide-react";
import { INK_MAINNET, IS_SEPOLIA_MINT, MINT_CHAIN } from "@/lib/contracts";
import { UnityMark } from "@/components/UnityLogo";
import { buildStatsHref, useUnity } from "@/components/UnityProvider";

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

const NAV_ITEMS = [
  { href: "/", label: "Overview", shortLabel: "Overview", icon: Sparkles },
  { href: "/stats", label: "Stats & Mint", shortLabel: "Stats", icon: Fingerprint },
  { href: "/collection", label: "1,111 Collection", shortLabel: "1,111", icon: Layers },
  { href: "/leaderboard", label: "Leaderboard", shortLabel: "Ranks", icon: Trophy },
  { href: "/docs", label: "Docs", shortLabel: "Docs", icon: BookOpen },
] as const;

export function WalletHeader() {
  const { connectedAddress, chainId, connecting, connectWallet, switchToInk } = useUnity();
  const pathname = usePathname();
  const router = useRouter();
  const isInk = chainId === MINT_CHAIN.id;
  const [searchValue, setSearchValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = buildStatsHref(searchValue);
    inputRef.current?.blur();
    router.push(target);
  };

  const isRouteActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#e8dcff]/[0.12] bg-[#0c081b]/85 backdrop-blur-xl">
        <div className="flex h-[64px] w-full items-center justify-between gap-3 px-4 sm:px-5">
          {/* Left: Unity emblem + wordmark + soft network pill */}
          <div className="flex min-w-0 shrink-0 items-center gap-2.5">
            <Link
              href="/"
              className="group flex items-center gap-2.5 focus:outline-none"
              aria-label="Unity Home"
            >
              <UnityMark
                size={28}
                className="shrink-0 transition-transform duration-300 group-hover:scale-110"
              />
              <span className="text-[17px] font-bold tracking-[-0.025em] text-[#fcfaff]">
                Unity
              </span>
            </Link>

            <span className="hidden items-center gap-1.5 rounded-full border border-[#e8dcff]/[0.14] bg-[#140e2b]/85 px-2.5 py-0.5 font-mono text-[10px] tracking-wide text-[#b4a7d6] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:inline-flex">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  IS_SEPOLIA_MINT
                    ? "bg-[#d3b8ff] shadow-[0_0_8px_#d3b8ff]"
                    : "bg-[#7be8ff] shadow-[0_0_8px_#7be8ff]"
                }`}
              />
              {IS_SEPOLIA_MINT ? "Ink Sepolia" : "Ink"}
            </span>
          </div>

          {/* Center: Pill quick search bar with ⌘K */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden max-w-[440px] flex-1 md:block"
            role="search"
            aria-label="Quick search X handle or wallet"
          >
            <div className="group relative flex items-center">
              <Search className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-[#b4a7d6] transition-colors group-focus-within:text-[#d3b8ff]" />
              <input
                ref={inputRef}
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search X handle or 0x wallet..."
                className="h-[40px] w-full rounded-full border border-[#e8dcff]/[0.14] bg-[#140e2b]/80 pl-10 pr-14 text-[13px] text-[#fcfaff] placeholder-[#b4a7d6]/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] outline-none transition focus:border-[#d3b8ff]/55 focus:bg-[#1a1238]"
              />
              <kbd className="pointer-events-none absolute right-3 inline-flex items-center gap-0.5 rounded-full border border-[#e8dcff]/[0.14] bg-[#1e163c] px-2 py-0.5 font-mono text-[10px] text-[#b4a7d6]">
                ⌘K
              </kbd>
            </div>
          </form>

          {/* Right: Docs pill + Chain switch + Connect wallet */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/docs"
              aria-current={isRouteActive("/docs") ? "page" : undefined}
              className={`inline-flex h-[38px] items-center gap-1.5 rounded-full border px-3 text-[13px] font-medium transition sm:px-3.5 ${
                isRouteActive("/docs")
                  ? "border-[#d3b8ff]/45 bg-[#271c4a] text-[#d3b8ff]"
                  : "border-transparent text-[#b4a7d6] hover:border-[#e8dcff]/[0.14] hover:bg-[#140e2b] hover:text-[#fcfaff]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Docs</span>
            </Link>

            {connectedAddress && !isInk && (
              <button
                type="button"
                onClick={switchToInk}
                className="inline-flex h-[38px] items-center gap-1.5 rounded-full border border-[#a78bfa] bg-[#271c4a] px-3 text-[12px] font-semibold text-[#fcfaff] transition hover:bg-[#32245f] sm:px-3.5"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-[#d3b8ff]" />
                <span className="hidden sm:inline">
                  {IS_SEPOLIA_MINT ? "Switch to Ink Sepolia" : "Switch to Ink"}
                </span>
                <span className="sm:hidden">Switch</span>
              </button>
            )}

            {connectedAddress ? (
              <button
                type="button"
                onClick={!isInk ? switchToInk : undefined}
                title={connectedAddress}
                className="ins-btn-raised inline-flex h-[38px] items-center gap-2 px-3.5 text-[13px]"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isInk ? "bg-[#7be8ff] shadow-[0_0_8px_#7be8ff]" : "bg-amber-300"
                  }`}
                />
                <span className="font-mono text-[12px] text-[#fcfaff]">
                  {shortAddr(connectedAddress)}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={connectWallet}
                disabled={connecting}
                className="ins-btn-raised inline-flex h-[38px] items-center gap-2 px-4 text-[13px] disabled:opacity-60"
              >
                <Wallet className="h-3.5 w-3.5 text-[#d3b8ff]" />
                <span>{connecting ? "Connecting..." : "Connect wallet"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Route Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="grid grid-cols-5 border-t border-[#e8dcff]/[0.09] bg-[#0c081b]/95 lg:hidden"
        >
          {NAV_ITEMS.map(({ href, shortLabel, label, icon: Icon }) => {
            const active = isRouteActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 border-b-2 px-0.5 py-2 text-[10px] font-semibold transition ${
                  active
                    ? "border-[#d3b8ff] bg-[#271c4a]/80 text-[#fcfaff]"
                    : "border-transparent text-[#b4a7d6] hover:bg-[#140e2b] hover:text-[#fcfaff]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? "text-[#d3b8ff]" : "text-[#b4a7d6]"
                  }`}
                />
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      {/* Desktop Left Icon Rail */}
      <aside
        aria-label="Primary navigation"
        className="fixed bottom-0 left-0 top-[64px] z-30 hidden w-[64px] flex-col items-center justify-between border-r border-[#e8dcff]/[0.1] bg-[#0c081b]/85 py-4 backdrop-blur-xl lg:flex"
      >
        <nav className="flex flex-col items-center gap-2">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = isRouteActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={`group relative flex h-11 w-11 items-center justify-center rounded-2xl border transition-all duration-200 ${
                  active
                    ? "border-[#d3b8ff]/45 bg-[#271c4a] text-[#d3b8ff] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_0_20px_rgba(155,109,255,0.28)]"
                    : "border-transparent text-[#b4a7d6] hover:scale-105 hover:bg-[#1e163c] hover:text-[#fcfaff]"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] transition-colors ${
                    active ? "text-[#d3b8ff]" : "group-hover:text-[#d3b8ff]"
                  }`}
                />
                <span className="pointer-events-none absolute left-[56px] z-50 whitespace-nowrap rounded-full border border-[#e8dcff]/[0.16] bg-[#140e2b] px-3 py-1 text-[12px] font-medium text-[#fcfaff] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
                  {label}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="flex flex-col items-center gap-2.5">
          <a
            href={INK_MAINNET.blockExplorerUrls[0]}
            target="_blank"
            rel="noreferrer"
            aria-label="Ink Explorer"
            className="group relative flex h-10 w-10 items-center justify-center rounded-2xl text-[#b4a7d6] transition hover:bg-[#1e163c] hover:text-[#fcfaff]"
          >
            <ArrowUpRight className="h-[17px] w-[17px]" />
            <span className="pointer-events-none absolute left-[56px] z-50 whitespace-nowrap rounded-full border border-[#e8dcff]/[0.16] bg-[#140e2b] px-3 py-1 text-[12px] font-medium text-[#fcfaff] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
              Ink Explorer
            </span>
          </a>

          <button
            type="button"
            onClick={connectedAddress ? (!isInk ? switchToInk : undefined) : connectWallet}
            aria-label={
              connectedAddress
                ? isInk
                  ? `Connected to ${MINT_CHAIN.name}`
                  : `Wrong network — switch to ${MINT_CHAIN.name}`
                : "Connect wallet"
            }
            className="group relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[#e8dcff]/[0.14] bg-[#140e2b] transition hover:border-[#d3b8ff]/45"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                connectedAddress
                  ? isInk
                    ? "bg-[#7be8ff] shadow-[0_0_10px_#7be8ff]"
                    : "bg-amber-300"
                  : "bg-[#b4a7d6]/45"
              }`}
            />
            <span className="pointer-events-none absolute left-[56px] z-50 whitespace-nowrap rounded-full border border-[#e8dcff]/[0.16] bg-[#140e2b] px-3 py-1 text-[12px] font-medium text-[#fcfaff] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
              {connectedAddress
                ? isInk
                  ? `${MINT_CHAIN.name} connected`
                  : `Switch to ${MINT_CHAIN.name}`
                : "Wallet disconnected"}
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
