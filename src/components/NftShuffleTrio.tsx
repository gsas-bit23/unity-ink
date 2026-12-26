"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SHOWCASE_TOKENS } from "@/data/collection-showcase";

const TOKENS = SHOWCASE_TOKENS;
const N = TOKENS.length;
/** Each card holds its NFT for a full 1000ms. */
const DWELL_MS = 1000;
/** The three cards swap one after another, ~333ms apart. */
const STAGGER_MS = Math.round(DWELL_MS / 3);
const SLOT_OFFSETS = [0, 5, 11];

const TIER_COLOR: Record<string, string> = {
  Genesis: "#7be8ff",
  Architect: "#f08cff",
  Builder: "#d3b8ff",
  Voyager: "#c9afff",
  Explorer: "#b4a7d6",
};

function pad(id: number) {
  return String(id).padStart(3, "0");
}

/**
 * Three fanned NFT cards that shuffle through all showcase PFPs.
 * Each card shows every NFT fully for ~1000ms; the cards swap in turn every ~333ms.
 * Slot steps differ by at most 1, and the offsets (0, 5, 11) keep all three distinct.
 */
export function NftShuffleTrio() {
  const [steps, setSteps] = useState<[number, number, number]>([0, 0, 0]);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const pausedRef = useRef(false);
  pausedRef.current = paused;
  const decodedRef = useRef<HTMLImageElement[]>([]);

  // Preload + decode every showcase image so swaps never flash a half-painted frame.
  useEffect(() => {
    let cancelled = false;
    const loads = TOKENS.map(
      (t) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.decoding = "async";
          img.src = t.image;
          decodedRef.current.push(img);
          if (img.decode) {
            img.decode().then(() => resolve()).catch(() => resolve());
          } else {
            img.onload = () => resolve();
            img.onerror = () => resolve();
          }
        })
    );
    Promise.all(loads).then(() => {
      if (!cancelled) setReady(true);
    });
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onMq = () => setReduced(mq.matches);
    mq.addEventListener?.("change", onMq);
    return () => {
      cancelled = true;
      mq.removeEventListener?.("change", onMq);
    };
  }, []);

  useEffect(() => {
    if (!ready || reduced) return;
    let cursor = 0;
    const id = window.setInterval(() => {
      if (pausedRef.current) return;
      const slot = cursor % 3;
      cursor += 1;
      setSteps((prev) => {
        const next: [number, number, number] = [prev[0], prev[1], prev[2]];
        next[slot] = prev[slot] + 1;
        return next;
      });
    }, STAGGER_MS);
    return () => window.clearInterval(id);
  }, [ready, reduced]);

  const slots = [
    {
      wrap: "group relative z-10 -mr-12 w-[126px] -rotate-[10deg] translate-y-4 rounded-3xl border border-[#e8dcff]/[0.18] bg-[#140e2b]/90 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_22px_50px_rgba(7,3,22,0.75)] transition-all duration-300 hover:z-30 hover:-translate-y-2 hover:-rotate-[5deg] hover:border-[#d3b8ff]/55 sm:-mr-16 sm:w-[198px]",
      badge: "mt-2 flex items-center justify-between px-1.5 font-mono text-[10px] text-[#b4a7d6]",
    },
    {
      wrap: "group relative z-20 w-[152px] -translate-y-2 rounded-3xl border border-[#d3b8ff]/45 bg-[#140e2b]/95 p-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.24),0_28px_72px_rgba(155,109,255,0.34)] transition-all duration-300 hover:-translate-y-5 hover:border-[#d3b8ff]/80 sm:w-[228px]",
      badge: "mt-2.5 flex items-center justify-between px-1.5 font-mono text-[10px] text-[#e6deff]",
    },
    {
      wrap: "group relative z-10 -ml-12 w-[126px] rotate-[10deg] translate-y-4 rounded-3xl border border-[#e8dcff]/[0.18] bg-[#140e2b]/90 p-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_22px_50px_rgba(7,3,22,0.75)] transition-all duration-300 hover:z-30 hover:-translate-y-2 hover:rotate-[5deg] hover:border-[#d3b8ff]/55 sm:-ml-16 sm:w-[198px]",
      badge: "mt-2 flex items-center justify-between px-1.5 font-mono text-[10px] text-[#b4a7d6]",
    },
  ];

  return (
    <div
      className="relative flex w-full max-w-[470px] items-center justify-center py-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      data-nft-shuffle="true"
      data-shuffle-dwell={DWELL_MS}
    >
      {/* Hidden preload stack keeps decoded bitmaps warm */}
      <div aria-hidden="true" className="pointer-events-none absolute h-0 w-0 overflow-hidden opacity-0">
        {TOKENS.map((t) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={t.tokenId} src={t.image} alt="" />
        ))}
      </div>

      {slots.map((slot, i) => {
        const token = TOKENS[(steps[i] + SLOT_OFFSETS[i]) % N];
        return (
          <Link
            key={i}
            href="/collection"
            aria-label={`${token.tier} · #${pad(token.tokenId)} — view the 1,111 collection`}
            className={slot.wrap}
            data-shuffle-slot={i}
            data-token-id={token.tokenId}
          >
            <div className="relative overflow-hidden rounded-2xl">
              {/* Stack every showcase image; only the active one is visible.
                  All stay mounted and decoded, so a swap never paints a blank frame. */}
              {TOKENS.map((t, k) => {
                const active = k === (steps[i] + SLOT_OFFSETS[i]) % N;
                return (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={t.tokenId}
                    src={t.image}
                    alt={active ? `Unity #${t.tokenId} · ${t.tier}` : ""}
                    aria-hidden={active ? undefined : true}
                    decoding="sync"
                    draggable={false}
                    className={`nft-shuffle-layer block h-auto w-full ${k === 0 ? "relative" : "absolute inset-0"} ${
                      active ? "nft-shuffle-layer-active" : ""
                    }`}
                  />
                );
              })}
            </div>
            <div className={slot.badge}>
              <span>{token.tier}</span>
              <span style={{ color: TIER_COLOR[token.tier] || "#d3b8ff" }}>#{pad(token.tokenId)}</span>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
