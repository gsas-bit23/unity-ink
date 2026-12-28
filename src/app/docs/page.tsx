import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  Fingerprint,
  Globe,
  Layers,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  INK_MAINNET,
  MINT_CHAIN,
  MAINNET_STATS_NFT_ADDRESS,
} from "@/lib/contracts";
import { PARTNER_COLLECTIONS } from "@/lib/partnerCollections";

export const metadata: Metadata = {
  title: "Docs — Unity on Ink",
  description:
    "Learn how Unity works, how Unity Power Score and tiers are calculated, how the two-phase 1,111 Collection mint works, and view verified contracts on Ink Mainnet.",
};

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Check your rank & activity",
    body: "Enter your Proof of Ink X handle and your Ink Mainnet wallet address to see your combined Unity Power Score and tier.",
    href: "/stats",
    cta: "Check your stats",
    icon: Fingerprint,
  },
  {
    step: "02",
    title: "Mint your Stats NFT",
    body: "Connect your X account and link your wallet with a free signature (no transaction) so you can only mint your own stats. One X account per wallet, and you can update your Stats NFT anytime.",
    href: "/stats",
    cta: "Go to Stats & Mint",
    icon: Sparkles,
  },
  {
    step: "03",
    title: "Check your WL spot",
    body: "Top 5 Ink NFT holders get a Phase 1 GTD (Priority FCFS) spot, and Unity Stats NFT holders get a Phase 2 FCFS spot. Each wallet gets 1 WL spot, and the 1,111 Collection mints on the OpenSea Studio Drop on Ink Mainnet.",
    href: "/collection",
    cta: "Open 1,111 Collection",
    icon: Layers,
  },
] as const;

const SCORE_TIERS = [
  {
    name: "Genesis",
    range: "850 – 1,000",
    detail: "Top Proof of Ink voices with deep Ink Mainnet transaction history and longevity.",
    highlight: true,
  },
  {
    name: "Architect",
    range: "650 – 849",
    detail: "High-conviction builders active across both X community discussions and Ink Mainnet apps.",
    highlight: false,
  },
  {
    name: "Builder",
    range: "400 – 649",
    detail: "Consistent Ink contributors with established wallet momentum and community presence.",
    highlight: false,
  },
  {
    name: "Voyager",
    range: "180 – 399",
    detail: "Active Ink Mainnet explorers growing their community rank and onchain footprint.",
    highlight: false,
  },
  {
    name: "Explorer",
    range: "0 – 179",
    detail: "New Ink community wallets taking their first verified step onchain.",
    highlight: false,
  },
] as const;

const COLLECTION_RULES = [
  {
    label: "Total Supply",
    value: "1,111 max",
    detail: "Strictly capped forever at 1,111 pieces.",
  },
  {
    label: "Wallet Limit",
    value: "1 per wallet",
    detail: "Each eligible wallet can mint one Unity Collection NFT.",
  },
  {
    label: "Mint Venue",
    value: "OpenSea Studio Drop",
    detail: "The 1,111 Collection mints on OpenSea Studio on Ink Mainnet, in two allowlist phases.",
  },
] as const;

export default function DocsPage() {
  const explorerBase = MINT_CHAIN.blockExplorerUrls[0];
  const contracts = [
    {
      name: "UnityStatsNFT",
      role: "Dynamic onchain Stats NFT pass storing your verified rank, activity, and tier. Holding one gives 1 Phase 2 FCFS spot.",
      address: MAINNET_STATS_NFT_ADDRESS,
      pending: "Mainnet Stats NFT launching soon",
    },
  ] as const;

  return (
    <div className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      {/* Header */}
      <header className="max-w-[700px]">
        <div className="inline-flex items-center gap-2 rounded-[4px] border border-[#f5f0ff]/[0.12] bg-[#141219]/85 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">
          <BookOpen className="h-3.5 w-3.5 text-[#c9afff]" />
          Unity Guide
        </div>
        <h1 className="section-display mt-4 text-[#fcfaff]">
          Everything you need to{" "}
          <span className="text-[#c9afff]">join Unity.</span>
        </h1>
        <p className="mt-4 text-[15px] leading-[1.65] text-[#aaa1b7] sm:text-[16px]">
          A plain-language guide to how Unity works, how your Unity Power Score and tier are earned,
          how the two-phase 1,111 Collection mint works on Ink Mainnet, and where to verify the contracts.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <Link href="/stats" className="ins-btn-primary inline-flex items-center gap-2 px-5 py-2.5 text-[14px]">
            Check your stats
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/collection" className="ins-link-secondary inline-flex items-center gap-1.5">
            Explore 1,111 collection
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </header>

      {/* 1. How Unity Works */}
      <section className="mt-14 border-t border-[#f5f0ff]/[0.08] pt-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
          01 · How Unity Works
        </p>
        <h2 className="mt-2 text-[26px] font-medium tracking-[-0.03em] text-[#fcfaff] sm:text-[32px]">
          Three simple steps from profile to collection
        </h2>
        <p className="mt-2 max-w-[640px] text-[14px] leading-[1.65] text-[#aaa1b7]">
          Unity connects your Ink community voice on X with your real wallet activity on Ink Mainnet
          into one onchain identity.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {HOW_IT_WORKS_STEPS.map(({ step, title, body, href, cta, icon: Icon }) => (
            <div
              key={step}
              className="ink-card flex flex-col justify-between rounded-[6px] p-5 sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#f5f0ff]/[0.11] bg-[#0c0b10] text-[#c9afff]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[11px] text-[#aaa1b7]">STEP {step}</span>
                </div>
                <h3 className="mt-4 text-[17px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                  {title}
                </h3>
                <p className="mt-2 text-[14px] leading-[1.6] text-[#aaa1b7]">{body}</p>
              </div>

              <div className="mt-5 border-t border-[#f5f0ff]/[0.07] pt-3.5">
                <Link
                  href={href}
                  className="ins-link-secondary inline-flex items-center gap-1.5 text-[13px]"
                >
                  {cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Unity Power Score & Tiers */}
      <section className="mt-14 border-t border-[#f5f0ff]/[0.08] pt-12">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
              02 · Unity Power Score &amp; Tiers
            </p>
            <h2 className="mt-2 text-[26px] font-medium tracking-[-0.03em] text-[#fcfaff] sm:text-[32px]">
              1,000 points across X presence and Ink Mainnet
            </h2>
            <p className="mt-2 max-w-[660px] text-[14px] leading-[1.65] text-[#aaa1b7]">
              Your Unity Power Score combines two equal halves—up to 500 points from Proof of Ink on
              X and up to 500 points from your Ink Mainnet wallet activity. You don&apos;t need both to
              start, and you can update your Stats NFT anytime.
            </p>
          </div>

          <Link
            href="/leaderboard"
            className="ins-link-secondary inline-flex shrink-0 items-center gap-1.5"
          >
            <Trophy className="h-3.5 w-3.5" />
            View Proof of Ink leaderboard
          </Link>
        </div>

        {/* Two Halves */}
        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="ink-card rounded-[6px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-medium text-[#fcfaff]">Proof of Ink on X</h3>
              <span className="rounded-[3px] border border-[#c9afff]/35 bg-[#231b32] px-2 py-0.5 font-mono text-[11px] text-[#c9afff]">
                Up to 500 pts
              </span>
            </div>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#aaa1b7]">
              Reflects your Proof of Ink rank, community score, and engagement across Ink ecosystem
              conversations on X. Unranked handles start at 0 here and can still qualify using Ink
              Mainnet activity.
            </p>
          </div>

          <div className="ink-card rounded-[6px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-[16px] font-medium text-[#fcfaff]">Ink Mainnet Activity</h3>
              <span className="rounded-[3px] border border-[#c9afff]/35 bg-[#231b32] px-2 py-0.5 font-mono text-[11px] text-[#c9afff]">
                Up to 500 pts
              </span>
            </div>
            <p className="mt-2.5 text-[14px] leading-[1.6] text-[#aaa1b7]">
              Measures your real onchain footprint on Ink Mainnet: lifetime transaction count, ETH
              and token holdings, how long your wallet has been active on Ink, and recent 30-day
              momentum.
            </p>
          </div>
        </div>

        {/* 5 Real Tiers */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-5">
          {SCORE_TIERS.map((tier) => (
            <div
              key={tier.name}
              className={`ink-card rounded-[6px] p-5 ${
                tier.highlight ? "border-[#c9afff]/40 bg-[#181424]/90" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[16px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                  {tier.name}
                </h3>
                <span className="rounded-[3px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] px-2 py-0.5 font-mono text-[10px] text-[#c9afff]">
                  {tier.range}
                </span>
              </div>
              <p className="mt-3 text-[13px] leading-[1.55] text-[#aaa1b7]">{tier.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. 1,111 Collection & Stats NFT Gate */}
      <section className="mt-14 border-t border-[#f5f0ff]/[0.08] pt-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
          03 · 1,111 Collection &amp; Two-Phase Mint
        </p>
        <h2 className="mt-2 text-[26px] font-medium tracking-[-0.03em] text-[#fcfaff] sm:text-[32px]">
          Two phases, 1 WL spot per wallet
        </h2>
        <p className="mt-2 max-w-[660px] text-[14px] leading-[1.65] text-[#aaa1b7]">
          The Unity Collection is capped at 1,111 pieces and limited to 1 per wallet. It mints on the
          OpenSea Studio Drop on Ink Mainnet in two phases, and both phases are first come, first served.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLLECTION_RULES.map((rule) => (
            <div key={rule.label} className="ink-card rounded-[6px] p-5">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#aaa1b7]">
                {rule.label}
              </div>
              <div className="mt-2 text-[22px] font-medium tracking-[-0.025em] text-[#c9afff]">
                {rule.value}
              </div>
              <p className="mt-2 text-[13px] leading-[1.55] text-[#aaa1b7]">{rule.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="ink-card rounded-[6px] p-5 sm:p-6">
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#c5abff]">
              Phase 1 · GTD (Priority FCFS)
            </div>
            <h3 className="mt-2 text-[17px] font-medium text-[#fcfaff]">Top 5 Ink NFT holders</h3>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#aaa1b7]">
              If your wallet holds at least 1 NFT from WIRED, QUOTRONS, Templars of the Storm, THINKERS_ or
              Primordia, it gets 1 WL spot in Phase 1. Holding more than 1 NFT, or holding from several of
              these collections, still gives 1 WL only.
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
            <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#c5abff]">
              Phase 2 · FCFS
            </div>
            <h3 className="mt-2 text-[17px] font-medium text-[#fcfaff]">Unity Stats NFT holders</h3>
            <p className="mt-2 text-[14px] leading-[1.6] text-[#aaa1b7]">
              Wallets holding a Unity Stats NFT get 1 FCFS spot in Phase 2, 1 per wallet. Use the WL
              eligibility checker on the 1,111 Collection page to see which phase your wallet qualifies for.
            </p>
            <Link href="/collection" className="ins-link-secondary mt-4 inline-flex items-center gap-1.5 text-[13px]">
              Check WL eligibility <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* 4. Network & Verified Contracts */}
      <section className="mt-14 border-t border-[#f5f0ff]/[0.08] pt-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
          04 · Network &amp; Verified Contracts
        </p>
        <h2 className="mt-2 text-[26px] font-medium tracking-[-0.03em] text-[#fcfaff] sm:text-[32px]">
          Ink Mainnet &amp; explorer links
        </h2>
        <p className="mt-2 max-w-[660px] text-[14px] leading-[1.65] text-[#aaa1b7]">
          Unity runs on Ink Mainnet (Chain {INK_MAINNET.id}). Your wallet stats are read live from Ink
          Mainnet, the Unity Stats NFT mints on Ink Mainnet, and the 1,111 Collection mints on the
          OpenSea Studio Drop on Ink Mainnet.
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 md:grid-cols-2">
          {/* Network Summary Card */}
          <div className="ink-card rounded-[6px] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[#fcfaff]">
              <Globe className="h-4 w-4 text-[#c9afff]" />
              <h3 className="text-[16px] font-medium">Networks</h3>
            </div>

            <div className="mt-4 space-y-3 font-mono text-[12px]">
              <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-3.5 py-2.5">
                <div>
                  <div className="text-[#fcfaff]">Ink Mainnet (Mint Network)</div>
                  <div className="mt-0.5 text-[11px] text-[#aaa1b7]">Chain ID: {INK_MAINNET.id}</div>
                </div>
                <a
                  href={explorerBase}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#c5abff] transition hover:text-[#e8dfff]"
                >
                  Explorer <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-3.5 py-2.5">
                <div>
                  <div className="text-[#fcfaff]">Ink Mainnet (Activity Source)</div>
                  <div className="mt-0.5 text-[11px] text-[#aaa1b7]">Chain ID: {INK_MAINNET.id}</div>
                </div>
                <a
                  href={INK_MAINNET.blockExplorerUrls[0]}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#c5abff] transition hover:text-[#e8dfff]"
                >
                  Explorer <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>

          {/* Verified Contracts Card */}
          <div className="ink-card rounded-[6px] p-5 sm:p-6">
            <div className="flex items-center gap-2 text-[#fcfaff]">
              <ShieldCheck className="h-4 w-4 text-[#c9afff]" />
              <h3 className="text-[16px] font-medium">Verified Contracts ({MINT_CHAIN.name})</h3>
            </div>

            <div className="mt-4 space-y-3">
              {contracts.map((contract) => (
                <div
                  key={contract.name}
                  className="rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-3.5 py-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[13px] font-medium text-[#fcfaff]">
                      {contract.name}
                    </span>
                    {contract.address ? (
                      <a
                        href={`${explorerBase}/address/${contract.address}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[11px] text-[#c5abff] transition hover:text-[#e8dfff]"
                      >
                        View on Explorer <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="font-mono text-[11px] text-[#aaa1b7]">{contract.pending}</span>
                    )}
                  </div>
                  <p className="mt-1 text-[12px] leading-[1.5] text-[#aaa1b7]">{contract.role}</p>
                  {contract.address && (
                    <div className="mt-2 break-all font-mono text-[11px] text-[#e2dce9]">
                      {contract.address}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
