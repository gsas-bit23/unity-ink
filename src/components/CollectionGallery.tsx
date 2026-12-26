"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import {
  COLLECTION_SUPPLY,
  RARITY_TIERS,
  SHOWCASE_TOKENS,
  TIER_SUPPLY,
  TRAIT_TYPES,
  type RarityTier,
  type ShowcaseToken,
} from "@/data/collection-showcase";

type Filter = "All" | RarityTier;

const TIER_STYLE: Record<RarityTier, { color: string; bg: string; border: string; glow: string }> = {
  Genesis: { color: "#f3d38a", bg: "rgba(243, 211, 138, 0.12)", border: "rgba(243, 211, 138, 0.38)", glow: "rgba(243, 211, 138, 0.22)" },
  Architect: { color: "#c9afff", bg: "rgba(201, 175, 255, 0.12)", border: "rgba(201, 175, 255, 0.38)", glow: "rgba(148, 103, 254, 0.26)" },
  Builder: { color: "#8fd3ff", bg: "rgba(143, 211, 255, 0.11)", border: "rgba(143, 211, 255, 0.34)", glow: "rgba(96, 170, 255, 0.22)" },
  Voyager: { color: "#f2a8dc", bg: "rgba(242, 168, 220, 0.11)", border: "rgba(242, 168, 220, 0.34)", glow: "rgba(226, 120, 196, 0.22)" },
  Explorer: { color: "#9fe3c8", bg: "rgba(159, 227, 200, 0.10)", border: "rgba(159, 227, 200, 0.32)", glow: "rgba(110, 210, 170, 0.18)" },
};

function padId(id: number) {
  return `#${String(id).padStart(4, "0")}`;
}

function TierBadge({ tier, className = "" }: { tier: RarityTier; className?: string }) {
  const s = TIER_STYLE[tier];
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] ${className}`}
      style={{ color: s.color, background: s.bg, borderColor: s.border }}
    >
      {tier}
    </span>
  );
}

export function CollectionGallery() {
  const [filter, setFilter] = useState<Filter>("All");
  const [openId, setOpenId] = useState<number | null>(null);
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const lastTrigger = useRef<HTMLElement | null>(null);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { All: SHOWCASE_TOKENS.length, Genesis: 0, Architect: 0, Builder: 0, Voyager: 0, Explorer: 0 };
    for (const t of SHOWCASE_TOKENS) c[t.tier] += 1;
    return c;
  }, []);

  const visible = useMemo(
    () => (filter === "All" ? SHOWCASE_TOKENS : SHOWCASE_TOKENS.filter((t) => t.tier === filter)),
    [filter]
  );

  const openIndex = openId === null ? -1 : visible.findIndex((t) => t.tokenId === openId);
  const active: ShowcaseToken | null = openIndex >= 0 ? visible[openIndex] : null;

  const close = useCallback(() => {
    setOpenId(null);
    lastTrigger.current?.focus?.();
  }, []);

  const step = useCallback(
    (dir: 1 | -1) => {
      setOpenId((cur) => {
        if (cur === null || visible.length === 0) return cur;
        const i = visible.findIndex((t) => t.tokenId === cur);
        if (i < 0) return cur;
        return visible[(i + dir + visible.length) % visible.length].tokenId;
      });
    },
    [visible]
  );

  useEffect(() => {
    if (openId === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") step(1);
      else if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [openId, close, step]);

  const filters: Filter[] = ["All", ...RARITY_TIERS];

  return (
    <section className="border-t border-[#f5f0ff]/[0.07] py-14 sm:py-20" aria-labelledby="unity-gallery-title">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">The Art</p>
            <h2 id="unity-gallery-title" className="section-display mt-3 text-[#fcfaff]">
              Meet the <span className="text-[#c9afff]">Unity drops.</span>
            </h2>
            <p className="mt-3 max-w-[460px] text-[15px] leading-[1.6] text-[#aaa1b7]">
              3D vinyl water-drops with swirling ink orbs. Tap any one to see its traits.
            </p>
          </div>

          {/* Rarity breakdown strip */}
          <div className="ink-card w-full rounded-[10px] p-4 lg:max-w-[520px]" aria-label="Rarity distribution across 1,111">
            <div className="flex items-center justify-between font-mono text-[11px] text-[#aaa1b7]">
              <span className="uppercase tracking-[0.14em]">Rarity split</span>
              <span>{COLLECTION_SUPPLY.toLocaleString()} total</span>
            </div>
            <div className="mt-3 flex h-[8px] w-full gap-[3px] overflow-hidden rounded-full">
              {RARITY_TIERS.map((tier) => (
                <span
                  key={tier}
                  className="h-full rounded-full"
                  style={{ width: `${(TIER_SUPPLY[tier] / COLLECTION_SUPPLY) * 100}%`, background: TIER_STYLE[tier].color }}
                />
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
              {RARITY_TIERS.map((tier) => (
                <li key={tier} className="flex items-center gap-1.5 text-[12px] text-[#e2dce9]">
                  <span className="h-2 w-2 rounded-full" style={{ background: TIER_STYLE[tier].color }} aria-hidden="true" />
                  <span className="font-mono text-[#fcfaff]">{TIER_SUPPLY[tier]}</span>
                  <span className="text-[#aaa1b7]">{tier}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Filter pills */}
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by rarity tier">
          {filters.map((f) => {
            const selected = filter === f;
            return (
              <button
                key={f}
                type="button"
                aria-pressed={selected}
                onClick={() => setFilter(f)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] transition-colors duration-200 ${
                  selected
                    ? "border-[#c9afff] bg-[#c9afff] text-[#180e2d]"
                    : "border-[#f5f0ff]/[0.12] bg-[#141219] text-[#e2dce9] hover:border-[#c9afff]/45 hover:bg-[#211b2c]"
                }`}
              >
                <span className="font-medium">{f}</span>
                <span className={`font-mono text-[11px] ${selected ? "text-[#180e2d]/70" : "text-[#aaa1b7]"}`}>({counts[f]})</span>
              </button>
            );
          })}
        </div>

        {/* Card grid */}
        <ul key={filter} className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {visible.map((t, i) => {
            const s = TIER_STYLE[t.tier];
            return (
              <li key={t.tokenId}>
                <button
                  type="button"
                  onClick={(e) => {
                    lastTrigger.current = e.currentTarget;
                    setOpenId(t.tokenId);
                  }}
                  className="unity-gallery-card group block w-full overflow-hidden rounded-[14px] border border-[#f5f0ff]/[0.10] bg-[#141219] text-left outline-none focus-visible:border-[#c9afff]/70"
                  style={{ animationDelay: `${Math.min(i, 12) * 45}ms` }}
                  aria-label={`View ${t.name}, ${t.tier}`}
                >
                  <div className="relative aspect-square overflow-hidden bg-[#0c0b10]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={t.image}
                      alt={`${t.name} — ${t.tier} 3D vinyl water-drop`}
                      width={640}
                      height={640}
                      loading={i < 4 ? "eager" : "lazy"}
                      decoding="async"
                      className="block h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
                      style={{ background: `linear-gradient(to top, rgba(12, 11, 16, 0.55), rgba(12, 11, 16, 0))` }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-3.5 sm:py-3">
                    <span className="font-mono text-[13px] text-[#fcfaff] sm:text-[14px]" style={{ textShadow: `0 0 18px ${s.glow}` }}>
                      {padId(t.tokenId)}
                    </span>
                    <TierBadge tier={t.tier} />
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Detail modal */}
      {active &&
        createPortal(
        <div
          className="unity-modal-backdrop fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
          style={{ background: "rgba(6, 4, 12, 0.78)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}
          onClick={close}
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="unity-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="unity-modal-panel relative max-h-[92vh] w-full max-w-[860px] overflow-y-auto rounded-t-[18px] border border-[#f5f0ff]/[0.12] bg-[#141219] shadow-[0_40px_120px_rgba(3,1,10,0.85)] sm:rounded-[18px]"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#f5f0ff]/[0.14] bg-[#0c0b10]/80 text-[#e2dce9] transition-colors hover:border-[#c9afff]/50 hover:text-[#fcfaff]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative bg-[#0c0b10]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ background: `radial-gradient(circle at 50% 55%, ${TIER_STYLE[active.tier].glow} 0%, rgba(12, 11, 16, 0) 68%)` }}
                />
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={active.image}
                  alt={`${active.name} — ${active.tier} 3D vinyl water-drop`}
                  width={640}
                  height={640}
                  className="relative block aspect-square w-full object-cover"
                />
              </div>

              <div className="flex flex-col p-5 sm:p-7">
                <div className="flex flex-wrap items-center gap-2 pr-10">
                  <TierBadge tier={active.tier} />
                  <span className="font-mono text-[11px] text-[#aaa1b7]">
                    Rank {active.rarityRank} of {COLLECTION_SUPPLY.toLocaleString()}
                  </span>
                </div>
                <h3 id="unity-modal-title" className="mt-3 text-[28px] font-semibold tracking-[-0.03em] text-[#fcfaff]">
                  {active.name}
                </h3>

                <dl className="mt-5 grid grid-cols-2 gap-2">
                  {TRAIT_TYPES.map((trait) => (
                    <div key={trait} className="rounded-[10px] border border-[#f5f0ff]/[0.09] bg-[#1d1925]/70 px-3 py-2">
                      <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#aaa1b7]">{trait}</dt>
                      <dd className="mt-0.5 text-[13px] font-medium text-[#fcfaff]">{active.traits[trait]}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-auto flex items-center justify-between gap-3 pt-6">
                  <button
                    type="button"
                    onClick={() => step(-1)}
                    aria-label="Previous"
                    className="ins-btn-raised inline-flex h-9 w-9 items-center justify-center"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="font-mono text-[11px] text-[#aaa1b7]">
                    {openIndex + 1} / {visible.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => step(1)}
                    aria-label="Next"
                    className="ins-btn-raised inline-flex h-9 w-9 items-center justify-center"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>,
          document.body
        )}
    </section>
  );
}
