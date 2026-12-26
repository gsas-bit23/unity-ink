"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { INK_MAINNET, MINT_CHAIN } from "@/lib/contracts";
import { UnityMark } from "@/components/UnityLogo";

const FOOTER_ROUTES = [
  { href: "/", label: "Overview" },
  { href: "/stats", label: "Stats & Mint" },
  { href: "/collection", label: "1,111 Collection" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/docs", label: "Docs" },
] as const;

export function SiteFooter() {
  const pathname = usePathname();

  return (
    <footer className="border-t border-[#f5f0ff]/[0.09] bg-[#0c0b10]/70 py-8 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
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
                Built on Ink · Minting on {MINT_CHAIN.name} ({MINT_CHAIN.id})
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

        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[#f5f0ff]/[0.07] pt-4 font-mono text-[11px] text-[#aaa1b7]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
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
          </div>

          <Link href="/docs" className="transition hover:text-[#c9afff]">
            Verified contracts &amp; scoring in Docs →
          </Link>
        </div>
      </div>
    </footer>
  );
}
