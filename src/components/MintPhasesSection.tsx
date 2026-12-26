import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { PARTNER_COLLECTIONS } from "@/lib/partnerCollections";
import { WlEligibilityChecker } from "@/components/WlEligibilityChecker";

export function MintPhasesSection({
  showChecker = true,
  checkerId = "wl-checker",
}: {
  showChecker?: boolean;
  checkerId?: string;
}) {
  return (
    <section className="border-t border-[#f5f0ff]/[0.07] py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">1,111 Collection Mint · Ink Mainnet</p>
        <h2 className="mt-2 text-[26px] font-medium tracking-[-0.03em] text-[#fcfaff] sm:text-[32px]">
          Two phases. <span className="text-[#c9afff]">1 WL spot per wallet.</span>
        </h2>
        <p className="mt-3 max-w-[720px] text-[14px] leading-[1.65] text-[#aaa1b7]">
          The 1,111 Unity Collection mints on the OpenSea Studio Drop on Ink Mainnet. Both phases are first come,
          first served, and every eligible wallet gets exactly 1 WL spot.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="ink-card rounded-[6px] p-5 sm:p-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">Phase 1 · GTD (Priority FCFS)</div>
            <h3 className="mt-2 text-[18px] font-medium text-[#fcfaff]">Top 5 Ink NFT holders</h3>
            <p className="mt-2 text-[13px] leading-[1.6] text-[#aaa1b7]">
              Hold at least 1 NFT from any of these 5 collections to get 1 WL spot. Holding more than 1 NFT, or
              holding NFTs from several of these collections, still gives 1 WL only. Phase 1 opens first and is
              first come, first served among eligible holders.
            </p>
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
          </div>

          <div className="ink-card rounded-[6px] p-5 sm:p-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">Phase 2 · FCFS</div>
            <h3 className="mt-2 text-[18px] font-medium text-[#fcfaff]">Unity Stats NFT holders</h3>
            <p className="mt-2 text-[13px] leading-[1.6] text-[#aaa1b7]">
              Mint your Unity Stats NFT on Ink Mainnet from the Stats &amp; Mint page. Every wallet holding a Stats
              NFT gets 1 FCFS spot in Phase 2, 1 per wallet.
            </p>
            <Link href="/stats" className="ins-link-secondary mt-4 inline-flex items-center gap-1 text-[13px]">
              Go to Stats &amp; Mint <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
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
