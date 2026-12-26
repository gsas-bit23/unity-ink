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
      <header className="sticky top-0 z-40 border-b border-[#f5f0ff]/[0.09] bg-[#0c0b10]/95 backdrop-blur-md">
        <div className="flex h-[64px] w-full items-center justify-between gap-3 px-4 sm:px-5">
          {/* Left: Unity emblem + wordmark + subtle network pill */}
          <div className="flex min-w-0 shrink-0 items-center gap-2.5">
            <Link
              href="/"
              className="group flex items-center gap-2.5 focus:outline-none"
              aria-label="Unity Home"
            >
              <UnityMark
                size={26}
                className="shrink-0 transition-transform duration-200 group-hover:scale-105"
              />
              <span className="text-[16px] font-semibold tracking-[-0.03em] text-[#fcfaff]">
                Unity
              </span>
            </Link>

            <span className="hidden items-center gap-1.5 rounded-[4px] border border-[#f5f0ff]/[0.11] bg-[#141219] px-2 py-0.5 font-mono text-[10px] tracking-wide text-[#aaa1b7] sm:inline-flex">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  IS_SEPOLIA_MINT ? "bg-[#c9afff]" : "bg-[#9467fe]"
                }`}
              />
              {IS_SEPOLIA_MINT ? "Ink Sepolia" : "Ink"}
            </span>
          </div>

          {/* Center: Quick search bar with ⌘K */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden max-w-[440px] flex-1 md:block"
            role="search"
            aria-label="Quick search X handle or wallet"
          >
            <div className="group relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#aaa1b7] transition-colors group-focus-within:text-[#c9afff]" />
              <input
                ref={inputRef}
                type="text"
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder="Search X handle or 0x wallet..."
                className="h-[38px] w-full rounded-[4px] border border-[#2e2938] bg-[#141219] pl-9 pr-14 text-[13px] text-[#fcfaff] placeholder-[#aaa1b7]/75 outline-none transition focus:border-[#c9afff]/60 focus:bg-[#17141f]"
              />
              <kbd className="pointer-events-none absolute right-2.5 inline-flex items-center gap-0.5 rounded-[3px] border border-[#f5f0ff]/[0.13] bg-[#1d1925] px-1.5 py-0.5 font-mono text-[10px] text-[#aaa1b7]">
                ⌘K
              </kbd>
            </div>
          </form>

          {/* Right: Docs link + Chain switch + Connect wallet */}
          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/docs"
              aria-current={isRouteActive("/docs") ? "page" : undefined}
              className={`inline-flex h-[36px] items-center gap-1.5 rounded-[4px] border px-2.5 text-[13px] font-medium transition sm:px-3 ${
                isRouteActive("/docs")
                  ? "border-[#c9afff]/40 bg-[#231b32] text-[#c9afff]"
                  : "border-transparent text-[#aaa1b7] hover:border-[#f5f0ff]/[0.1] hover:bg-[#141219] hover:text-[#fcfaff]"
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Docs</span>
            </Link>

            {connectedAddress && !isInk && (
              <button
                type="button"
                onClick={switchToInk}
                className="inline-flex h-[36px] items-center gap-1.5 rounded-[4px] border border-[#8e73b9] bg-[#231b32] px-2.5 text-[12px] font-medium text-[#fcfaff] transition hover:bg-[#2c223f] sm:px-3"
              >
                <AlertTriangle className="h-3.5 w-3.5 text-[#c9afff]" />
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
                className="ins-btn-raised inline-flex h-[36px] items-center gap-2 px-3 text-[13px]"
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isInk ? "bg-[#c9afff] shadow-[0_0_8px_#c9afff]" : "bg-amber-300"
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
                className="ins-btn-raised inline-flex h-[36px] items-center gap-2 px-3.5 text-[13px] disabled:opacity-60"
              >
                <Wallet className="h-3.5 w-3.5 text-[#c9afff]" />
                <span>{connecting ? "Connecting..." : "Connect wallet"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Mobile / Tablet Route Navigation */}
        <nav
          aria-label="Mobile navigation"
          className="grid grid-cols-5 border-t border-[#f5f0ff]/[0.07] bg-[#0c0b10]/95 lg:hidden"
        >
          {NAV_ITEMS.map(({ href, shortLabel, label, icon: Icon }) => {
            const active = isRouteActive(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 border-b-2 px-0.5 py-2 text-[10px] font-medium transition ${
                  active
                    ? "border-[#c9afff] bg-[#231b32] text-[#fcfaff]"
                    : "border-transparent text-[#aaa1b7] hover:bg-[#141219] hover:text-[#fcfaff]"
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 shrink-0 ${
                    active ? "text-[#c9afff]" : "text-[#aaa1b7]"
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
        className="fixed bottom-0 left-0 top-[64px] z-30 hidden w-[60px] flex-col items-center justify-between border-r border-[#f5f0ff]/[0.09] bg-[#0c0b10]/95 backdrop-blur-md py-4 lg:flex"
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
                className={`group relative flex h-10 w-10 items-center justify-center rounded-[4px] border transition ${
                  active
                    ? "border-[#c9afff]/35 bg-[#231b32] text-[#c9afff]"
                    : "border-transparent text-[#aaa1b7] hover:bg-[#1d1925] hover:text-[#fcfaff]"
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] transition-colors ${
                    active ? "text-[#c9afff]" : "group-hover:text-[#c9afff]"
                  }`}
                />
                <span className="pointer-events-none absolute left-[52px] z-50 whitespace-nowrap rounded-[4px] border border-[#f5f0ff]/[0.13] bg-[#141219] px-2.5 py-1 text-[12px] font-medium text-[#fcfaff] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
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
            className="group relative flex h-10 w-10 items-center justify-center rounded-[4px] text-[#aaa1b7] transition hover:bg-[#1d1925] hover:text-[#fcfaff]"
          >
            <ArrowUpRight className="h-[17px] w-[17px]" />
            <span className="pointer-events-none absolute left-[52px] z-50 whitespace-nowrap rounded-[4px] border border-[#f5f0ff]/[0.13] bg-[#141219] px-2.5 py-1 text-[12px] font-medium text-[#fcfaff] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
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
            className="group relative flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#141219] transition hover:border-[#c9afff]/40"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                connectedAddress
                  ? isInk
                    ? "bg-[#c9afff] shadow-[0_0_10px_#c9afff]"
                    : "bg-amber-300"
                  : "bg-[#aaa1b7]/45"
              }`}
            />
            <span className="pointer-events-none absolute left-[52px] z-50 whitespace-nowrap rounded-[4px] border border-[#f5f0ff]/[0.13] bg-[#141219] px-2.5 py-1 text-[12px] font-medium text-[#fcfaff] opacity-0 shadow-lg transition-opacity duration-150 group-hover:opacity-100">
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
