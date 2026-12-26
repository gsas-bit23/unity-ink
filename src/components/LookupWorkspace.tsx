"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  CheckCircle2,
  Lock,
  Unlock,
  Activity,
  Trophy,
  RefreshCw,
  AlertCircle,
  Layers,
  ExternalLink,
} from "lucide-react";
import { createPublicClient, createWalletClient, custom, http, isAddress } from "viem";
import type { XLookupResult } from "@/lib/x-data";
import type { OnchainStatsResult } from "@/lib/onchain";
import {
  INK_MAINNET,
  IS_SEPOLIA_MINT,
  MINT_CHAIN,
  MINT_CHAIN_LABEL,
  STATS_NFT_ADDRESS,
  UNITY_NFT_ADDRESS,
  UNITY_COLLECTION_ABI,
  UNITY_STATS_ABI,
} from "@/lib/contracts";
import { buildStatsNftSvg, buildUnityCollectionSvg, unityTierOf } from "@/lib/svg-preview";

interface LookupWorkspaceProps {
  connectedAddress: string | null;
  chainId: number | null;
  selectedHandleFromBoard: string | null;
  onConnect: () => void;
  onSwitchInk: () => void;
}

const SAMPLE_HANDLES = ["ANITAONINKCTO", "Ryven2o", "OttoSuwen", "RektInk", "OG_Branxi"];

const inkPublicClient = createPublicClient({
  transport: http(MINT_CHAIN.rpcUrls[0]),
});

export function LookupWorkspace({
  connectedAddress,
  chainId,
  selectedHandleFromBoard,
  onConnect,
  onSwitchInk,
}: LookupWorkspaceProps) {
  const [xHandle, setXHandle] = useState("Ryven2o");
  const [walletAddr, setWalletAddr] = useState("0x5802d509c6fc216dc25084d3fa69d4ec0f59d955");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [xStats, setXStats] = useState<XLookupResult | null>(null);
  const [onchainStats, setOnchainStats] = useState<OnchainStatsResult | null>(null);

  // Onchain contract state (when deployed)
  const contractsDeployed = Boolean(STATS_NFT_ADDRESS && UNITY_NFT_ADDRESS);
  const [hasStatsNft, setHasStatsNft] = useState(false);
  const [hasUnityNft, setHasUnityNft] = useState(false);
  const [unityTotalMinted, setUnityTotalMinted] = useState<number>(0);
  const [unityMintPrice, setUnityMintPrice] = useState<bigint>(0n);

  // Interactive preview simulation when contracts are not yet deployed
  const [simStatsMinted, setSimStatsMinted] = useState(false);
  const [simUnityMinted, setSimUnityMinted] = useState(false);
  const [txStatus, setTxStatus] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [mintingStep, setMintingStep] = useState<"stats" | "unity" | null>(null);

  useEffect(() => {
    if (selectedHandleFromBoard) {
      setXHandle(selectedHandleFromBoard);
      void runLookup(selectedHandleFromBoard, walletAddr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHandleFromBoard]);

  useEffect(() => {
    if (connectedAddress && isAddress(connectedAddress)) {
      setWalletAddr(connectedAddress);
    }
  }, [connectedAddress]);

  useEffect(() => {
    void runLookup(xHandle, walletAddr);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!contractsDeployed) return;
    const readContracts = async () => {
      try {
        const [totalMinted, price] = await Promise.all([
          inkPublicClient.readContract({
            address: UNITY_NFT_ADDRESS as `0x${string}`,
            abi: UNITY_COLLECTION_ABI,
            functionName: "totalMinted",
          }),
          inkPublicClient.readContract({
            address: UNITY_NFT_ADDRESS as `0x${string}`,
            abi: UNITY_COLLECTION_ABI,
            functionName: "mintPrice",
          }),
        ]);
        setUnityTotalMinted(Number(totalMinted));
        setUnityMintPrice(price);

        const checkAddr = connectedAddress || (isAddress(walletAddr) ? walletAddr : null);
        if (checkAddr && isAddress(checkAddr)) {
          const [statsBal, unityMinted] = await Promise.all([
            inkPublicClient.readContract({
              address: STATS_NFT_ADDRESS as `0x${string}`,
              abi: UNITY_STATS_ABI,
              functionName: "balanceOf",
              args: [checkAddr as `0x${string}`],
            }),
            inkPublicClient.readContract({
              address: UNITY_NFT_ADDRESS as `0x${string}`,
              abi: UNITY_COLLECTION_ABI,
              functionName: "hasMinted",
              args: [checkAddr as `0x${string}`],
            }),
          ]);
          setHasStatsNft(statsBal > 0n);
          setHasUnityNft(Boolean(unityMinted));
        }
      } catch {
        // ignore read failures when contracts aren't deployed on current rpc
      }
    };
    void readContracts();
  }, [contractsDeployed, connectedAddress, walletAddr, txHash]);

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
      tokenId: simStatsMinted ? 1 : 42,
      xHandle: xStats?.handle || xHandle.replace(/^@+/, "") || "inkmember",
      xGlobalRank: xStats?.global?.rank ?? 0,
      xInkRank: xStats?.inkOnly?.rank ?? 0,
      xInkScore: Math.max(xStats?.global?.inkScore ?? 0, xStats?.inkOnly?.inkScore ?? 0),
      onchainTxCount: onchainStats?.txCount ?? 0,
      onchainScore: onchainStats?.onchainScore ?? 0,
      unityPowerScore,
    });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [xStats, onchainStats, xHandle, unityPowerScore, simStatsMinted]);

  const unitySvgDataUri = useMemo(() => {
    const svg = buildUnityCollectionSvg({
      tokenId: Math.min(1111, (contractsDeployed ? unityTotalMinted : simUnityMinted ? 1 : 1) || 1),
      tier: unityTier,
      xHandle: xStats?.handle || xHandle.replace(/^@+/, "") || "inkmember",
    });
    return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
  }, [xStats, xHandle, unityTier, contractsDeployed, unityTotalMinted, simUnityMinted]);

  const effectiveHasStats = contractsDeployed ? hasStatsNft : simStatsMinted;
  const effectiveHasUnity = contractsDeployed ? hasUnityNft : simUnityMinted;

  async function handleMintStats() {
    setTxStatus(null);
    setTxHash(null);

    if (!contractsDeployed) {
      setMintingStep("stats");
      await new Promise((r) => setTimeout(r, 650));
      setSimStatsMinted(true);
      setMintingStep(null);
      setTxStatus("Preview simulation: Ink Unity Stats NFT minted! Unity 1,111 mint is now unlocked.");
      return;
    }

    if (!connectedAddress) {
      onConnect();
      return;
    }
    if (chainId !== MINT_CHAIN.id) {
      onSwitchInk();
      return;
    }

    try {
      setMintingStep("stats");
      const eth = (window as unknown as { ethereum?: unknown }).ethereum;
      if (!eth) throw new Error("No browser wallet found");

      const nonce = await inkPublicClient.readContract({
        address: STATS_NFT_ADDRESS as `0x${string}`,
        abi: UNITY_STATS_ABI,
        functionName: "nonces",
        args: [connectedAddress as `0x${string}`],
      });

      const attestRes = await fetch("/api/attest", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          address: connectedAddress,
          xHandle: xStats?.handle || xHandle,
          nonce: Number(nonce),
        }),
      }).then((r) => r.json());

      if (attestRes.error) throw new Error(attestRes.error);

      const walletClient = createWalletClient({
        transport: custom(eth as Parameters<typeof custom>[0]),
      });

      const fn = hasStatsNft ? "updateStats" : "mintStats";
      const hash = await walletClient.writeContract({
        account: connectedAddress as `0x${string}`,
        chain: null,
        address: STATS_NFT_ADDRESS as `0x${string}`,
        abi: UNITY_STATS_ABI,
        functionName: fn,
        args: [
          attestRes.payload.xHandle,
          attestRes.payload.xGlobalRank,
          attestRes.payload.xInkRank,
          BigInt(attestRes.payload.xInkScore),
          BigInt(attestRes.payload.onchainTxCount),
          attestRes.payload.onchainScore,
          attestRes.payload.unityPowerScore,
          BigInt(attestRes.deadline),
          attestRes.signature as `0x${string}`,
        ],
      });

      setTxHash(hash);
      setTxStatus(hasStatsNft ? "Stats NFT updated on Ink Mainnet!" : "Ink Unity Stats NFT minted on Ink Mainnet!");
      setHasStatsNft(true);
    } catch (err) {
      setTxStatus(err instanceof Error ? err.message : "Transaction cancelled or failed");
    } finally {
      setMintingStep(null);
    }
  }

  async function handleMintUnity() {
    setTxStatus(null);
    setTxHash(null);

    if (!effectiveHasStats) {
      setTxStatus("Mint your Ink Unity Stats NFT first to unlock the Unity 1,111 collection.");
      return;
    }

    if (!contractsDeployed) {
      setMintingStep("unity");
      await new Promise((r) => setTimeout(r, 650));
      setSimUnityMinted(true);
      setMintingStep(null);
      setTxStatus(`Preview simulation: Unity #1 / 1,111 minted! Ready for ${MINT_CHAIN_LABEL} contract deployment.`);
      return;
    }

    if (!connectedAddress) {
      onConnect();
      return;
    }
    if (chainId !== MINT_CHAIN.id) {
      onSwitchInk();
      return;
    }

    try {
      setMintingStep("unity");
      const eth = (window as unknown as { ethereum?: unknown }).ethereum;
      if (!eth) throw new Error("No browser wallet found");

      const walletClient = createWalletClient({
        transport: custom(eth as Parameters<typeof custom>[0]),
      });

      const hash = await walletClient.writeContract({
        account: connectedAddress as `0x${string}`,
        chain: null,
        address: UNITY_NFT_ADDRESS as `0x${string}`,
        abi: UNITY_COLLECTION_ABI,
        functionName: "mint",
        value: unityMintPrice,
      });

      setTxHash(hash);
      setHasUnityNft(true);
      setTxStatus("Unity NFT minted on Ink Mainnet! Welcome to the 1,111.");
    } catch (err) {
      setTxStatus(err instanceof Error ? err.message : "Unity mint failed");
    } finally {
      setMintingStep(null);
    }
  }

  return (
    <section id="lookup" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Lookup Bar */}
      <div className="ink-card rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.2em] text-[#9B6BFF]">
              Member Identity Lookup
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">
              Check Your X Ink Rank &amp; Live Inkchain Stats
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SAMPLE_HANDLES.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => {
                  setXHandle(h);
                  void runLookup(h, walletAddr);
                }}
                className="rounded-lg border border-[#7132F5]/30 bg-[#140E26] px-2.5 py-1 font-mono text-xs text-zinc-300 transition hover:border-[#9B6BFF] hover:text-white"
              >
                @{h}
              </button>
            ))}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void runLookup(xHandle, walletAddr);
          }}
          className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-12"
        >
          <div className="md:col-span-4">
            <label className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-zinc-400">
              X Handle
            </label>
            <input
              type="text"
              value={xHandle}
              onChange={(e) => setXHandle(e.target.value)}
              placeholder="@Ryven2o"
              className="w-full rounded-xl border border-[#7132F5]/30 bg-[#08070F] px-4 py-3 font-mono text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#9B6BFF]"
            />
          </div>

          <div className="md:col-span-6">
            <div className="mb-1.5 flex items-center justify-between">
              <label className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                Inkchain Wallet Address (Mainnet 57073)
              </label>
              {connectedAddress && (
                <button
                  type="button"
                  onClick={() => setWalletAddr(connectedAddress)}
                  className="font-mono text-[11px] text-[#9B6BFF] hover:underline"
                >
                  Use connected
                </button>
              )}
            </div>
            <input
              type="text"
              value={walletAddr}
              onChange={(e) => setWalletAddr(e.target.value)}
              placeholder="0x..."
              className="w-full rounded-xl border border-[#7132F5]/30 bg-[#08070F] px-4 py-3 font-mono text-sm text-white placeholder-zinc-500 outline-none transition focus:border-[#9B6BFF]"
            />
          </div>

          <div className="flex items-end md:col-span-2">
            <button
              type="submit"
              disabled={loading}
              className="ink-glow-btn flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:opacity-60"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              {loading ? "Loading" : "Analyze"}
            </button>
          </div>
        </form>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}
      </div>

      {/* Unified Score Banner */}
      {(xStats || onchainStats) && (
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left 7 cols: Unified Power + X Stats + Onchain Stats */}
          <div className="space-y-6 lg:col-span-7">
            {/* Unity Power Banner */}
            <div className="ink-card relative overflow-hidden rounded-3xl p-6">
              <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-[#7132F5]/20 blur-3xl" />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#9B6BFF]">
                    Combined Unity Power Score
                  </p>
                  <div className="mt-1 flex items-baseline gap-3">
                    <span className="text-5xl font-bold tracking-tight text-white">{unityPowerScore}</span>
                    <span className="font-mono text-sm text-zinc-400">/ 1,000</span>
                    <span className="rounded-full bg-gradient-to-r from-[#7132F5] to-[#9B6BFF] px-3 py-1 font-mono text-xs font-semibold uppercase tracking-wider text-white">
                      {unityTier}
                    </span>
                  </div>
                </div>
                <div className="flex gap-3 font-mono text-xs">
                  <div className="rounded-xl border border-white/10 bg-[#090712] px-3.5 py-2.5">
                    <div className="text-zinc-400">X Score</div>
                    <div className="mt-0.5 text-base font-semibold text-white">
                      {xStats?.xNormalizedScore ?? 0} <span className="text-zinc-500">/ 500</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-[#090712] px-3.5 py-2.5">
                    <div className="text-zinc-400">Onchain</div>
                    <div className="mt-0.5 text-base font-semibold text-white">
                      {onchainStats?.onchainScore ?? 0} <span className="text-zinc-500">/ 500</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7132F5] to-[#C084FC] transition-all duration-500"
                  style={{ width: `${Math.max(3, (unityPowerScore / 1000) * 100)}%` }}
                />
              </div>
            </div>

            {/* X Ink Stats */}
            <div className="ink-card rounded-3xl p-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Trophy className="h-5 w-5 text-[#9B6BFF]" />
                  <h3 className="text-lg font-bold text-white">
                    X Ink Contributor Stats {xStats?.handle ? `(@${xStats.handle})` : ""}
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-zinc-400">
                  Proof of Ink · 20,373 creators
                </span>
              </div>

              {xStats && xStats.found ? (
                <>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatTile
                      label="Global Rank"
                      value={xStats.global ? `#${xStats.global.rank.toLocaleString()}` : "Unranked"}
                      sub={xStats.global ? `Top ${(100 - xStats.global.percentile + 0.01).toFixed(2)}% of 20,373` : "All ecosystem"}
                      accent
                    />
                    <StatTile
                      label="Ink-Only Rank"
                      value={xStats.inkOnly ? `#${xStats.inkOnly.rank.toLocaleString()}` : "Unranked"}
                      sub={xStats.inkOnly ? `Top ${(100 - xStats.inkOnly.percentile + 0.01).toFixed(2)}% of 10,815` : "No Ink-only posts"}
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

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/5 bg-[#090712] px-4 py-3 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono uppercase tracking-wider text-zinc-400">Ecosystem Posts:</span>
                      {Object.entries(xStats.global?.projectPostCounts || {}).map(([proj, cnt]) => (
                        <span
                          key={proj}
                          className="rounded-lg border border-[#7132F5]/30 bg-[#7132F5]/10 px-2.5 py-1 font-mono text-zinc-200"
                        >
                          {proj}: <strong className="text-white">{cnt}</strong>
                        </span>
                      ))}
                    </div>
                    <span className="font-mono text-zinc-400">
                      First post: <strong className="text-zinc-200">{xStats.global?.firstPost || "—"}</strong>
                    </span>
                  </div>
                </>
              ) : (
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#090712] p-4 text-sm text-zinc-400">
                  Handle <span className="font-mono text-zinc-200">@{xStats?.query || xHandle}</span> is currently{" "}
                  <strong className="text-white">Unranked (0 Ink Score)</strong> on Proof of Ink. You can still mint
                  your Ink Unity Stats NFT using your live onchain Inkchain stats.
                </div>
              )}
            </div>

            {/* Onchain Inkchain Stats */}
            <div className="ink-card rounded-3xl p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <Activity className="h-5 w-5 text-[#9B6BFF]" />
                  <h3 className="text-lg font-bold text-white">Live Onchain Inkchain Stats</h3>
                </div>
                {onchainStats && (
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] text-emerald-300">
                    {onchainStats.onchainTier} · {onchainStats.rankBracket}
                  </span>
                )}
              </div>

              {onchainStats ? (
                <>
                  <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
                    <StatTile
                      label="ETH Balance"
                      value={`${onchainStats.ethBalance} ETH`}
                      sub="Ink Mainnet"
                    />
                    <StatTile
                      label="Total Txs"
                      value={onchainStats.txCount.toLocaleString()}
                      sub={onchainStats.txs30d !== null ? `${onchainStats.txs30d.toLocaleString()} in 30d` : "Lifetime"}
                      accent
                    />
                    <StatTile
                      label="Active Age"
                      value={onchainStats.activeDays ? `${onchainStats.activeDays}d` : "New"}
                      sub={onchainStats.firstSeenAt ? `Since ${onchainStats.firstSeenAt}` : "No outbound txs"}
                    />
                    <StatTile
                      label="Onchain Score"
                      value={`${onchainStats.onchainScore} / 500`}
                      sub={`Est. ${onchainStats.estimatedPercentile}th pct`}
                      accent
                    />
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl border border-white/5 bg-[#090712] p-3.5 font-mono text-xs sm:grid-cols-4">
                    <div>
                      <span className="text-zinc-500">Tx Pts:</span>{" "}
                      <span className="text-zinc-200">{onchainStats.scoreBreakdown.txPoints}/240</span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Balance Pts:</span>{" "}
                      <span className="text-zinc-200">{onchainStats.scoreBreakdown.balancePoints}/100</span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Age Pts:</span>{" "}
                      <span className="text-zinc-200">{onchainStats.scoreBreakdown.agePoints}/100</span>
                    </div>
                    <div>
                      <span className="text-zinc-500">30d Momentum:</span>{" "}
                      <span className="text-zinc-200">{onchainStats.scoreBreakdown.momentumPoints}/60</span>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-400">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>Core tokens held:</span>
                      {onchainStats.coreTokens.length > 0 ? (
                        onchainStats.coreTokens.map((t) => (
                          <span
                            key={t.symbol}
                            className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-zinc-200"
                          >
                            {t.balance} {t.symbol}
                          </span>
                        ))
                      ) : (
                        <span className="font-mono text-zinc-500">0 core ERC-20s detected</span>
                      )}
                    </div>
                    <span className="font-mono text-[11px] text-zinc-500">
                      Sources: {onchainStats.dataSources.join(" + ")} · Block #{onchainStats.latestBlock.toLocaleString()}
                    </span>
                  </div>
                </>
              ) : (
                <div className="mt-4 rounded-2xl border border-white/10 bg-[#090712] p-4 text-sm text-zinc-400">
                  Enter an Inkchain wallet address above to pull live onchain stats from Ink Mainnet.
                </div>
              )}
            </div>
          </div>

          {/* Right 5 cols: Dual Onchain NFT Preview & Mint Hub */}
          <div className="space-y-6 lg:col-span-5">
            <div className="ink-card rounded-3xl p-6">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#9B6BFF]">
                    Two-Step Onchain Mint
                  </span>
                  <h3 className="mt-0.5 text-xl font-bold text-white">Stats Pass → Unity 1,111</h3>
                </div>
                <div className="flex flex-col items-end gap-1.5">
                {IS_SEPOLIA_MINT && (
                  <span className="rounded-full border border-amber-400/40 bg-amber-500/15 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                    Ink Sepolia Testnet
                  </span>
                )}
                <span className="rounded-full border border-[#7132F5]/40 bg-[#7132F5]/15 px-3 py-1 font-mono text-xs text-[#D4BFFF]">
                  {contractsDeployed ? `${unityTotalMinted} / 1,111` : simUnityMinted ? "1 / 1,111 (Sim)" : "0 / 1,111"}
                </span>
              </div>
              </div>

              {!contractsDeployed && (
                <div className="mt-4 rounded-2xl border border-[#7132F5]/35 bg-[#7132F5]/10 px-4 py-3 text-xs text-[#E2D4FF]">
                  <strong className="font-semibold text-white">Ready for {MINT_CHAIN_LABEL} Deployment:</strong> Contracts are
                  compiled &amp; verified locally. Use the buttons below to test the interactive mint flow &amp; live
                  onchain SVG output before mainnet deploy.
                </div>
              )}

              {/* Live SVG Previews */}
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/10 bg-[#08070F] p-2.5">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    <span>1. Stats NFT</span>
                    {effectiveHasStats ? (
                      <span className="text-emerald-400">Minted</span>
                    ) : (
                      <span className="text-[#9B6BFF]">Preview</span>
                    )}
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={statsSvgDataUri}
                    alt="Ink Unity Stats NFT Onchain Preview"
                    className="w-full rounded-xl border border-[#7132F5]/25"
                  />
                </div>

                <div className="rounded-2xl border border-white/10 bg-[#08070F] p-2.5">
                  <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                    <span>2. Unity NFT</span>
                    {effectiveHasUnity ? (
                      <span className="text-emerald-400">Minted</span>
                    ) : effectiveHasStats ? (
                      <span className="text-emerald-300">Unlocked</span>
                    ) : (
                      <span className="text-zinc-500">Locked</span>
                    )}
                  </div>
                  <div className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={unitySvgDataUri}
                      alt="Unity 1,111 NFT Onchain Preview"
                      className={`w-full rounded-xl border border-[#7132F5]/25 transition ${
                        effectiveHasStats ? "opacity-100" : "opacity-55 grayscale-[35%]"
                      }`}
                    />
                    {!effectiveHasStats && (
                      <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-black/35">
                        <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0B0914]/90 px-3 py-1 font-mono text-[10px] text-zinc-200">
                          <Lock className="h-3 w-3 text-[#9B6BFF]" /> Stats NFT Required
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={handleMintStats}
                  disabled={mintingStep !== null}
                  className="ink-glow-btn flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold text-white transition disabled:opacity-60"
                >
                  {mintingStep === "stats" ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : effectiveHasStats ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  {contractsDeployed
                    ? effectiveHasStats
                      ? "Refresh Onchain Stats NFT"
                      : "Step 1: Mint Ink Unity Stats NFT"
                    : effectiveHasStats
                      ? "Step 1 Simulated: Stats NFT Minted"
                      : "Step 1: Preview Mint Stats NFT"}
                </button>

                <button
                  type="button"
                  onClick={handleMintUnity}
                  disabled={mintingStep !== null || !effectiveHasStats || effectiveHasUnity}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3.5 text-sm font-semibold transition ${
                    effectiveHasUnity
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-200"
                      : effectiveHasStats
                        ? "border-[#9B6BFF]/60 bg-[#1B1236] text-white hover:bg-[#25184B]"
                        : "cursor-not-allowed border-white/10 bg-white/5 text-zinc-500"
                  }`}
                >
                  {mintingStep === "unity" ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : effectiveHasUnity ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : effectiveHasStats ? (
                    <Unlock className="h-4 w-4 text-[#9B6BFF]" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  {effectiveHasUnity
                    ? "Unity NFT Minted (1 / 1 per Wallet)"
                    : contractsDeployed
                      ? "Step 2: Mint Unity NFT (1,111 Supply)"
                      : "Step 2: Preview Mint Unity NFT (1,111 Supply)"}
                </button>
              </div>

              {txStatus && (
                <div className="mt-4 rounded-xl border border-[#7132F5]/30 bg-[#0A0814] p-3 text-xs text-zinc-200">
                  <div>{txStatus}</div>
                  {txHash && (
                    <a
                      href={`${MINT_CHAIN.blockExplorerUrls[0]}/tx/${txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-mono text-[#9B6BFF] hover:underline"
                    >
                      View on {MINT_CHAIN.name} Explorer <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}

              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-white/10 pt-4 text-center font-mono text-[11px]">
                <div>
                  <div className="text-zinc-500">SUPPLY</div>
                  <div className="mt-0.5 font-semibold text-white">1,111</div>
                </div>
                <div>
                  <div className="text-zinc-500">ARTWORK</div>
                  <div className="mt-0.5 font-semibold text-white">100% Onchain</div>
                </div>
                <div>
                  <div className="text-zinc-500">GATE</div>
                  <div className="mt-0.5 font-semibold text-[#9B6BFF] flex items-center justify-center gap-1">
                    <Layers className="h-3 w-3" /> Stats NFT
                  </div>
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
    <div className="rounded-2xl border border-white/5 bg-[#090712] p-3.5">
      <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">{label}</div>
      <div className={`mt-1 text-xl font-bold ${accent ? "text-[#C4A6FF]" : "text-white"}`}>{value}</div>
      <div className="mt-0.5 font-mono text-[11px] text-zinc-500">{sub}</div>
    </div>
  );
}

function compactNum(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}
