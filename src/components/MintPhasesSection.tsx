"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PARTNER_COLLECTIONS } from "@/lib/partnerCollections";
import { WlEligibilityChecker } from "@/components/WlEligibilityChecker";
import { LocalMintTime, LocalTimeZone, MintButton, MintCountdown, useMintNow } from "@/components/MintStatus";
import { MINT, getMintPhase, type MintPhase } from "@/lib/mint";

function scheduleState(now: number | null, start: number, end: number) {
  if (now === null) return null;
  if (now < start) return "Upcoming";
  if (now < end) return "Live now";
  return "Ended";
}

export function MintSchedule() {
  const now = useMintNow();
  const phase: MintPhase | null = now === null ? null : getMintPhase(now);

  const cards = [
    {
      key: "top5",
      label: "1 · Early mint",
      title: "Top 5 Ink NFT holders",
      body: "For the 2,207 wallets on OpenSea's Top 5 holder allowlist.",
      start: MINT.top5Start,
      end: MINT.publicStart,
    },
    {
      key: "public",
      label: "2 · Open to everyone",
      title: "Public mint",
      body: "Any wallet can mint. No allowlist needed.",
      start: MINT.publicStart,
      end: MINT.end,
    },
  ] as const;

  return (
    <div>
      <div className="mb-3 flex justify-end font-mono text-[11px] text-[#b4a7d6]">
        <LocalTimeZone />
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {cards.map((card) => {
          const state = scheduleState(now, card.start, card.end);
          const active = phase === card.key;
          return (
            <div
              key={card.key}
              data-testid={`mint-phase-${card.key}`}
              className={`ink-card rounded-[16px] p-5 transition duration-300 sm:p-6 ${
                active ? "!border-[#c9afff]/60 shadow-[0_0_32px_rgba(155,109,255,0.18)]" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">{card.label}</div>
                {state && (
                  <span
                    data-testid="phase-label"
                    className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] ${
                      active
                        ? "border-[#7be8ff]/40 bg-[#14313d] text-[#7be8ff]"
                        : "border-[#f5f0ff]/10 text-[#b4a7d6]"
                    }`}
                  >
                    {state}
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-[20px] font-medium text-[#fcfaff]">{card.title}</h3>
              <p className="mt-2 text-[13px] leading-[1.6] text-[#e2dce9]" data-testid="phase-time">
                <LocalMintTime value={card.start} end={card.end} />
              </p>
              <p className="mt-2 text-[13px] leading-[1.6] text-[#aaa1b7]">
                {card.body} Free, limit 1 per wallet.
              </p>
              {card.key === "top5" && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {PARTNER_COLLECTIONS.map((c) => (
                    <a
                      key={c.key}
                      href={c.openseaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] px-2.5 py-1 text-[12px] text-[#e2dce9] transition hover:border-[#c9afff]/40 hover:text-[#c9afff]"
                    >
                      {c.name} <ExternalLink className="h-3 w-3 opacity-60" />
                    </a>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function MintPhasesSection({
  showChecker = true,
  showCountdown = true,
  checkerId = "wl-checker",
}: {
  showChecker?: boolean;
  showCountdown?: boolean;
  checkerId?: string;
}) {
  return (
    <section className="border-t border-[#f5f0ff]/[0.07] py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-end">
          <div className="lg:py-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">
              1,111 Collection Mint · Ink Mainnet
            </p>
            <h2 className="mt-2 text-[26px] font-medium tracking-[-0.03em] text-[#fcfaff] sm:text-[36px]">
              Free mint on OpenSea. <span className="text-[#c9afff]">1 per wallet, each phase.</span>
            </h2>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <MintButton />
              <Link href="/docs" className="ins-link-secondary inline-flex items-center gap-1.5">
                Mint details <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
          {showCountdown && (
            <div className="w-full lg:max-w-[500px]">
              <MintCountdown />
            </div>
          )}
        </div>

        <div className="mt-8">
          <MintSchedule />
        </div>

        {showChecker && (
          <div className="mt-6">
            <WlEligibilityChecker id={checkerId} />
          </div>
        )}
      </div>
    </section>
  );
}
