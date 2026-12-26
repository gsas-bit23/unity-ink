"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import {
  INK_MAINNET,
  MINT_CHAIN,
  STATS_NFT_ADDRESS,
  UNITY_NFT_ADDRESS,
} from "@/lib/contracts";
import { UnityMark } from "@/components/UnityLogo";

const FOOTER_ROUTES = [
  { href: "/", label: "Overview" },
  { href: "/stats", label: "Stats & Mint" },
  { href: "/collection", label: "1,111 Collection" },
  { href: "/leaderboard", label: "Leaderboard" },
] as const;

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function SiteFooter() {
  const pathname = usePathname();

  return (
    <footer className="border-t border-[#f5f0ff]/[0.09] bg-[#0c0b10] py-10">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="Unity Home" className="shrink-0">
              <UnityMark size={22} />
            </Link>
            <div>
              <Link
                href="/"
                className="text-[14px] font-semibold tracking-[-0.02em] text-[#fcfaff] transition hover:text-[#c9afff]"
              >
                Unity
              </Link>
              <p className="font-mono text-[11px] text-[#aaa1b7]">
                Ink Mainnet (57073) · Mint Chain: {MINT_CHAIN.name} ({MINT_CHAIN.id})
              </p>
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px]"
          >
            {FOOTER_ROUTES.map(({ href, label }) => {
              const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`transition ${
                    active
                      ? "font-medium text-[#c9afff]"
                      : "text-[#aaa1b7] hover:text-[#fcfaff]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[#f5f0ff]/[0.07] pt-5 font-mono text-[11px] text-[#aaa1b7]">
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
  );
}
