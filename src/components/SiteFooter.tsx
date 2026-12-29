"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { INK_MAINNET, MINT_CHAIN } from "@/lib/contracts";
import { UnityMark } from "@/components/UnityLogo";
import { MINT } from "@/lib/mint";

const FOOTER_ROUTES = [
  { href: "/", label: "Overview" },
  { href: "/stats", label: "Stats" },
  { href: "/collection", label: "1,111 Collection" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/docs", label: "Docs" },
] as const;

export function SiteFooter() {
  const pathname = usePathname();

  return (
    <footer className="border-t border-[#e8dcff]/[0.1] bg-[#0c081b]/90 py-8 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-5 px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <UnityMark size={24} />
            <span className="text-[15px] font-bold tracking-[-0.02em] text-[#fcfaff]">
              Unity
            </span>
            <span className="text-[#b4a7d6]/40">·</span>
            <span className="text-[12px] text-[#b4a7d6]">
              Glossy 3D Vinyl Identity &amp; 1,111 Collection on Ink
            </span>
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
                      ? "font-semibold text-[#d3b8ff]"
                      : "text-[#b4a7d6] hover:text-[#fcfaff]"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-2 border-t border-[#e8dcff]/[0.08] pt-4 font-mono text-[11px] text-[#b4a7d6]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={MINT.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition hover:text-[#d3b8ff]"
            >
              Unity on OpenSea <ArrowUpRight className="h-3 w-3" />
            </a>

            <a
              href={INK_MAINNET.blockExplorerUrls[0]}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 transition hover:text-[#d3b8ff]"
            >
              Ink Explorer <ArrowUpRight className="h-3 w-3" />
            </a>

            {MINT_CHAIN.id !== INK_MAINNET.id && (
              <a
                href={MINT_CHAIN.blockExplorerUrls[0]}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 transition hover:text-[#d3b8ff]"
              >
                {MINT_CHAIN.name} Explorer <ArrowUpRight className="h-3 w-3" />
              </a>
            )}
          </div>

          <Link href="/docs" className="transition hover:text-[#d3b8ff]">
            Scoring &amp; collection guide in Docs →
          </Link>
        </div>
      </div>
    </footer>
  );
}
