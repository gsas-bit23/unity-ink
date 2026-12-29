"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  Activity,
  Trophy,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import { isAddress } from "viem";
import type { XLookupResult } from "@/lib/x-data";
import type { OnchainStatsResult } from "@/lib/onchain";
import { buildStatsNftSvg, unityTierOf } from "@/lib/svg-preview";
import { useUnity } from "@/components/UnityProvider";

interface LookupWorkspaceProps {
  initialHandle?: string | null;
  initialAddress?: string | null;
}

const SAMPLE_HANDLES = ["ANITAONINKCTO", "Ryven2o", "OttoSuwen", "RektInk", "OG_Branxi"];

export function LookupWorkspace({
  initialHandle = null,
  initialAddress = null,
}: LookupWorkspaceProps) {
  const { connectedAddress } = useUnity();

  const [xHandle, setXHandle] = useState(
    initialHandle ? initialHandle.trim().replace(/^@+/, "") : ""
  );
  const [walletAddr, setWalletAddr] = useState(
    initialAddress ? initialAddress.trim() : ""
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [xStats, setXStats] = useState<XLookupResult | null>(null);
  const [onchainStats, setOnchainStats] = useState<OnchainStatsResult | null>(null);

  // 3D tilt card interaction state
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; sx: number; sy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    sx: 50,
    sy: 30,
    active: false,
  });

  const prevConnectedRef = useRef<string | null>(connectedAddress);

  // Sync URL query params (?handle= / ?address=) and run lookup automatically
  useEffect(() => {
    const cleanHandle = (initialHandle ?? "").trim().replace(/^@+/, "");
    const cleanAddr = (initialAddress ?? "").trim();

    if (cleanHandle && cleanAddr) {
      setXHandle(cleanHandle);
      setWalletAddr(cleanAddr);
      void runLookup(cleanHandle, cleanAddr);
    } else if (cleanHandle) {
      const addr = connectedAddress && isAddress(connectedAddress) ? connectedAddress : "";
      setXHandle(cleanHandle);
      setWalletAddr(addr);
      void runLookup(cleanHandle, addr);
    } else if (cleanAddr) {
      setXHandle("");
      setWalletAddr(cleanAddr);
      void runLookup("", cleanAddr);
    } else {
      const addr =
        connectedAddress && isAddress(connectedAddress) ? connectedAddress : "";
      setXHandle("");
      setWalletAddr(addr);
      if (addr) {
        void runLookup("", addr);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialHandle, initialAddress]);

  // When a user connects or switches wallets while already on /stats, prefill their wallet
  // unless an explicit ?address= query param is being inspected.
  useEffect(() => {
    const prev = prevConnectedRef.current;
    prevConnectedRef.current = connectedAddress;
    if (connectedAddress && connectedAddress !== prev && isAddress(connectedAddress) && !initialAddress) {
      setWalletAddr(connectedAddress);
      void runLookup(xHandle, connectedAddress);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [connectedAddress, initialAddress]);

  async function runLookup(handleInput: string, addressInput: string) {
    setError(null);
    const cleanHandle = handleInput.trim().replace(/^@+/, "");
    const cleanAddr = addressInput.trim();

    if (!cleanHandle && !cleanAddr) {
      setError("Enter an X handle or Inkchain wallet address.");
      return;
    }
    if (cleanAddr && !isAddress(cleanAddr)) {
      setError("Please enter a valid 0x EVM wallet address.");
      return;
    }

    setLoading(true);
    try {
      const [xRes, onchainRes] = await Promise.all([
        cleanHandle
          ? fetch(`/api/x-stats?handle=${encodeURIComponent(cleanHandle)}`).then((r) => r.json())
          : Promise.resolve(null),
        cleanAddr
          ? fetch(`/api/onchain?address=${encodeURIComponent(cleanAddr)}`).then((r) => r.json())
          : Promise.resolve(null),
      ]);

      if (xRes?.error) throw new Error(xRes.error);
      if (onchainRes?.error) throw new Error(onchainRes.error);

      setXStats(xRes);
      setOnchainStats(onchainRes);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Lookup failed");
    } finally {
      setLoading(false);
    }
  }

  const unityPowerScore = useMemo(() => {
    return Math.min(1000, (xStats?.xNormalizedScore ?? 0) + (onchainStats?.onchainScore ?? 0));
  }, [xStats, onchainStats]);

  const unityTier = useMemo(() => unityTierOf(unityPowerScore), [unityPowerScore]);

  const statsSvgDataUri = useMemo(() => {
    const svg = buildStatsNftSvg({
      xHandle: xStats?.handle || xHandle.replace(/^@+/, "") || "inkmember",
      xGlobalRank: xStats?.global?.rank ?? 0,
      xInkRank: xStats?.inkOnly?.rank ?? 0,
      xInkScore: Math.max(xStats?.global?.inkScore ?? 0, xStats?.inkOnly?.inkScore ?? 0),
      onchainTxCount: onchainStats?.txCount ?? 0,
      onchainScore: onchainStats?.onchainScore ?? 0,
      unityPowerScore,
    });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [xStats, onchainStats, xHandle, unityPowerScore]);

  const handleCardPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 12;
    const rx = (0.5 - py) * 12;
    setTilt({ rx, ry, sx: px * 100, sy: py * 100, active: true });
  };

  const handleCardPointerLeave = () => {
    setTilt({ rx: 0, ry: 0, sx: 50, sy: 30, active: false });
  };

  return (
    <section className="mx-auto max-w-[1280px] px-5 py-12 sm:px-8 sm:py-16 lg:px-10">
      {/* Editorial Section Heading */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
            Identity &amp; Activity Lookup
          </p>
          <h1 className="section-display mt-3 text-[#fcfaff]">
            Your Ink stats,{" "}
            <span className="text-[#c9afff]">live onchain.</span>
          </h1>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#aaa1b7]">
            <span>Check your Proof of Ink X rank and live Ink Mainnet wallet activity.</span>
            <Link href="/docs" className="ins-link-secondary inline-flex items-center gap-1 text-[13px]">
              How scoring works <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>

        {/* Sample quick handles */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 font-mono text-[11px] text-[#aaa1b7]">Try:</span>
          {SAMPLE_HANDLES.map((h) => (
            <button
              key={h}
              type="button"
              onClick={() => {
                setXHandle(h);
                void runLookup(h, walletAddr);
              }}
              className="rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#141219] px-2.5 py-1 font-mono text-[11px] text-[#aaa1b7] transition hover:border-[#c9afff]/45 hover:bg-[#1d1925] hover:text-[#fcfaff]"
            >
              @{h}
            </button>
          ))}
        </div>
      </div>

      {/* Low-Clutter Lookup Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void runLookup(xHandle, walletAddr);
        }}
        className="ink-card mt-7 rounded-[6px] p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-4">
            <label htmlFor="unity-x-handle" className="mb-1.5 block text-[12px] text-[#aaa1b7]">
              X handle
            </label>
            <input
              id="unity-x-handle"
              type="text"
              value={xHandle}
              onChange={(e) => setXHandle(e.target.value)}
              placeholder="@Ryven2o"
              className="h-[44px] w-full rounded-[4px] border border-[#2e2938] bg-[#0c0b10] px-3.5 font-mono text-[13px] text-[#fcfaff] placeholder-[#aaa1b7]/65 outline-none transition focus:border-[#c9afff]/65"
            />
          </div>

          <div className="md:col-span-6">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label htmlFor="unity-wallet-addr" className="text-[12px] text-[#aaa1b7]">
                Ink Mainnet wallet address
              </label>
              {connectedAddress && (
                <button
                  type="button"
                  onClick={() => {
                    setWalletAddr(connectedAddress);
                    void runLookup(xHandle, connectedAddress);
                  }}
                  className="font-mono text-[11px] text-[#c5abff] transition hover:text-[#e8dfff]"
                >
                  Use connected
                </button>
              )}
            </div>
            <input
              id="unity-wallet-addr"
              type="text"
              value={walletAddr}
              onChange={(e) => setWalletAddr(e.target.value)}
              placeholder="0x..."
              className="h-[44px] w-full rounded-[4px] border border-[#2e2938] bg-[#0c0b10] px-3.5 font-mono text-[13px] text-[#fcfaff] placeholder-[#aaa1b7]/65 outline-none transition focus:border-[#c9afff]/65"
            />
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="ins-btn-primary flex h-[44px] w-full items-center justify-center gap-2 px-5 disabled:opacity-60"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              <span>{loading ? "Checking" : "Check"}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-3 flex items-center gap-2 rounded-[4px] border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </form>

      {/* 2-Column Showcase: Left Stats | Right 3D Tilted Stats Card */}
      {(xStats || onchainStats) && (
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left 7 columns: Stats Summary */}
          <div className="space-y-5 lg:col-span-7">
            {/* Unity Power Score Summary */}
            <div className="ink-card rounded-[6px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#aaa1b7]">
                    Unity Power Score
                  </p>
                  <div className="mt-1.5 flex items-baseline gap-3">
                    <span className="text-[46px] font-semibold leading-none tracking-[-0.045em] text-[#fcfaff]">
                      {unityPowerScore}
                    </span>
                    <span className="font-mono text-[13px] text-[#aaa1b7]">/ 1,000</span>
                    <span className="rounded-[4px] border border-[#c9afff]/35 bg-[#231b32] px-2.5 py-0.5 font-mono text-[11px] uppercase tracking-wider text-[#c9afff]">
                      {unityTier}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3 font-mono text-[12px]">
                  <div className="rounded-[4px] border border-[#f5f0ff]/[0.09] bg-[#0c0b10] px-3.5 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Proof of Ink</div>
                    <div className="mt-0.5 text-[15px] font-medium text-[#fcfaff]">
                      {xStats?.xNormalizedScore ?? 0}
                      <span className="text-[11px] text-[#aaa1b7]"> / 500</span>
                    </div>
                  </div>
                  <div className="rounded-[4px] border border-[#f5f0ff]/[0.09] bg-[#0c0b10] px-3.5 py-2">
                    <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Ink Mainnet</div>
                    <div className="mt-0.5 text-[15px] font-medium text-[#fcfaff]">
                      {onchainStats?.onchainScore ?? 0}
                      <span className="text-[11px] text-[#aaa1b7]"> / 500</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 h-[5px] w-full overflow-hidden rounded-full bg-[#1d1925]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#9467fe] to-[#c9afff] transition-all duration-500"
                  style={{ width: `${Math.max(3, (unityPowerScore / 1000) * 100)}%` }}
                />
              </div>
            </div>

            {/* Proof of Ink X Stats */}
            <div className="ink-card rounded-[6px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Trophy className="h-4 w-4 text-[#c9afff]" />
                  <h2 className="text-[16px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                    Proof of Ink X Rank {xStats?.handle ? `(@${xStats.handle})` : ""}
                  </h2>
                </div>
                <Link href="/leaderboard" className="font-mono text-[11px] text-[#c5abff] hover:text-[#e8dfff]">
                  20,373 indexed creators
                </Link>
              </div>

              {xStats && xStats.found ? (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatTile
                      label="Ink-Only Rank"
                      value={xStats.inkOnly ? `#${xStats.inkOnly.rank.toLocaleString()}` : "Unranked"}
                      sub={
                        xStats.inkOnly
                          ? `Top ${(100 - xStats.inkOnly.percentile + 0.01).toFixed(2)}%`
                          : "10,815 Ink creators"
                      }
                      accent
                    />
                    <StatTile
                      label="All Rank"
                      value={xStats.global ? `#${xStats.global.rank.toLocaleString()}` : "Unranked"}
                      sub={
                        xStats.global
                          ? `Top ${(100 - xStats.global.percentile + 0.01).toFixed(2)}%`
                          : "20,373 ecosystem"
                      }
                      accent
                    />
                    <StatTile
                      label="Ink Score"
                      value={(xStats.global?.inkScore ?? xStats.inkOnly?.inkScore ?? 0).toLocaleString()}
                      sub="Proof of Ink pts"
                    />
                    <StatTile
                      label="Impressions"
                      value={compactNum(xStats.global?.impressions ?? xStats.inkOnly?.impressions ?? 0)}
                      sub={`${(xStats.global?.likes ?? 0).toLocaleString()} likes`}
                    />
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f5f0ff]/[0.07] pt-3 text-[12px] text-[#aaa1b7]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {Object.entries(xStats.global?.projectPostCounts || {})
                        .slice(0, 6)
                        .map(([proj, cnt]) => (
                          <span
                            key={proj}
                            className="rounded-[3px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-2 py-0.5 font-mono text-[11px] text-[#aaa1b7]"
                          >
                            {proj} <strong className="font-medium text-[#e2dce9]">{cnt}</strong>
                          </span>
                        ))}
                    </div>
                    <span className="font-mono text-[11px] text-[#aaa1b7]">
                      First post: <span className="text-[#e2dce9]">{xStats.global?.firstPost || "—"}</span>
                    </span>
                  </div>
                </>
              ) : (
                <p className="mt-3 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-4 py-2.5 text-[13px] text-[#aaa1b7]">
                  {xStats?.query || xHandle ? (
                    <>
                      <span className="font-mono text-[#fcfaff]">@{xStats?.query || xHandle}</span> is unranked on
                      Proof of Ink—your Ink Mainnet activity still counts.
                    </>
                  ) : (
                    "Add an X handle above to include your Proof of Ink rank."
                  )}
                </p>
              )}
            </div>

            {/* Ink Mainnet Onchain Activity */}
            <div className="ink-card rounded-[6px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#c9afff]" />
                  <h2 className="text-[16px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                    Ink Mainnet Onchain Activity
                  </h2>
                </div>
                {onchainStats && (
                  <span className="font-mono text-[11px] text-[#c5abff]">
                    {onchainStats.onchainTier} · Block #{onchainStats.latestBlock.toLocaleString()}
                  </span>
                )}
              </div>

              {onchainStats ? (
                <>
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatTile
                      label="Total Txs"
                      value={onchainStats.txCount.toLocaleString()}
                      sub={onchainStats.txs30d !== null ? `${onchainStats.txs30d.toLocaleString()} in 30d` : "Lifetime"}
                      accent
                    />
                    <StatTile
                      label="ETH Balance"
                      value={`${onchainStats.ethBalance}`}
                      sub="ETH on Ink"
                    />
                    <StatTile
                      label="Tokens & Type"
                      value={`${onchainStats.tokensCount}`}
                      sub={onchainStats.isContract ? "Contract acct" : "EOA wallet"}
                    />
                    <StatTile
                      label="Wallet Age"
                      value={onchainStats.activeDays ? `${onchainStats.activeDays}d` : "New"}
                      sub={onchainStats.firstSeenAt ? `Since ${onchainStats.firstSeenAt}` : "No outbound txs"}
                    />
                  </div>

                  {onchainStats.coreTokens.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-[#f5f0ff]/[0.07] pt-3 font-mono text-[11px]">
                      {onchainStats.coreTokens.map((t) => (
                        <span
                          key={t.symbol}
                          className="rounded-[3px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-1.5 py-0.5 text-[#e2dce9]"
                        >
                          {t.balance} {t.symbol}
                        </span>
                      ))}
                    </div>
                  )}
                </>
              ) : (
                <p className="mt-3 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-4 py-2.5 text-[13px] text-[#aaa1b7]">
                  Enter a wallet address above to check live Ink Mainnet activity.
                </p>
              )}
            </div>

            {/* Compact Collection & WL Link Card */}
            <div className="ink-card rounded-[6px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">
                    1,111 Collection · Ink Mainnet
                  </p>
                  <p className="mt-1.5 text-[13px] leading-[1.6] text-[#aaa1b7]">
                    Stats NFT minting is closed. Check Phase 1 Top 5 holder WL eligibility below or explore the
                    1,111 Collection.
                  </p>
                </div>
                <Link
                  href="/collection"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-[4px] border border-[#c9afff]/45 bg-[#1d1925] px-4 py-2.5 text-[13px] font-medium text-[#fcfaff] transition hover:bg-[#282135]"
                >
                  <ShieldCheck className="h-4 w-4 text-[#c9afff]" />
                  <span>Explore 1,111 Collection</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Right 5 columns: Interactive 3D Tilted Stats Card */}
          <div className="lg:sticky lg:top-[88px] lg:col-span-5">
            <div className="ink-card rounded-[6px] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#e2dce9]">
                  Unity Stats Card
                </span>
                <span className="font-mono text-[11px] text-[#c5abff]">Live Preview</span>
              </div>

              {/* 3D Tilted Interactive Stage */}
              <div
                className="relative mt-5 flex items-center justify-center py-3"
                style={{ perspective: "1100px" }}
              >
                {/* Soft violet radial backlight */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 rounded-full blur-[46px] transition-opacity duration-300"
                  style={{
                    opacity: tilt.active ? 0.9 : 0.6,
                    background:
                      "radial-gradient(circle, rgba(201, 175, 255, 0.28) 0%, rgba(148, 103, 254, 0.16) 50%, rgba(12, 11, 16, 0) 76%)",
                  }}
                />

                <div
                  ref={cardRef}
                  onPointerMove={handleCardPointerMove}
                  onPointerLeave={handleCardPointerLeave}
                  className="relative z-10 w-full max-w-[360px] overflow-hidden rounded-[12px] border border-[#f5f0ff]/[0.16] bg-[#141219] p-2 shadow-[0_24px_64px_rgba(7,3,18,0.72)] transition-transform duration-200 ease-out will-change-transform"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                  }}
                >
                  {/* Specular glass sheen following pointer */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 rounded-[12px] transition-opacity duration-200"
                    style={{
                      opacity: tilt.active ? 0.5 : 0.18,
                      background: `radial-gradient(circle at ${tilt.sx}% ${tilt.sy}%, rgba(255, 255, 255, 0.24) 0%, rgba(201, 175, 255, 0.08) 28%, transparent 62%)`,
                    }}
                  />

                  <div className="relative overflow-hidden rounded-[8px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={statsSvgDataUri}
                      alt="Ink Unity Stats Card Preview"
                      style={{ colorScheme: "only dark" }}
                      className="block h-auto w-full rounded-[8px]"
                    />
                  </div>
                </div>
              </div>

              {/* Metadata strip */}
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#f5f0ff]/[0.08] pt-4 text-center font-mono text-[11px]">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Network</div>
                  <div className="mt-0.5 text-[#fcfaff]">Ink Mainnet</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Score</div>
                  <div className="mt-0.5 text-[#fcfaff]">{unityPowerScore} / 1,000</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Tier</div>
                  <div className="mt-0.5 text-[#c9afff]">{unityTier}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function StatTile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] p-3">
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#aaa1b7]">{label}</div>
      <div
        className={`mt-1 truncate text-[19px] font-medium tracking-[-0.025em] ${
          accent ? "text-[#c9afff]" : "text-[#fcfaff]"
        }`}
      >
        {value}
      </div>
      <div className="mt-0.5 truncate font-mono text-[11px] text-[#aaa1b7]">{sub}</div>
    </div>
  );
}

function compactNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}
