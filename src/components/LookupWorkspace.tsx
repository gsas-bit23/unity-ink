"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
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
  ExternalLink,
  Layers,
} from "lucide-react";
import { createPublicClient, createWalletClient, custom, http, isAddress } from "viem";
import type { XLookupResult } from "@/lib/x-data";
import type { OnchainStatsResult } from "@/lib/onchain";
import {
  IS_SEPOLIA_MINT,
  MINT_CHAIN,
  MINT_CHAIN_LABEL,
  STATS_NFT_ADDRESS,
  UNITY_NFT_ADDRESS,
  UNITY_COLLECTION_ABI,
  UNITY_STATS_ABI,
} from "@/lib/contracts";
import { buildStatsNftSvg, buildUnityCollectionSvg, unityTierOf } from "@/lib/svg-preview";

export interface MintStateSnapshot {
  contractsDeployed: boolean;
  unityTotalMinted: number;
  effectiveHasStats: boolean;
  effectiveHasUnity: boolean;
  simUnityMinted: boolean;
}

interface LookupWorkspaceProps {
  connectedAddress: string | null;
  chainId: number | null;
  selectedHandleFromBoard: { handle: string; seq: number } | null;
  quickSearchRequest: { query: string; seq: number } | null;
  onConnect: () => void;
  onSwitchInk: () => void;
  onMintStateChange?: (snapshot: MintStateSnapshot) => void;
}

const SAMPLE_HANDLES = ["ANITAONINKCTO", "Ryven2o", "OttoSuwen", "RektInk", "OG_Branxi"];

const inkPublicClient = createPublicClient({
  transport: http(MINT_CHAIN.rpcUrls[0]),
});

export function LookupWorkspace({
  connectedAddress,
  chainId,
  selectedHandleFromBoard,
  quickSearchRequest,
  onConnect,
  onSwitchInk,
  onMintStateChange,
}: LookupWorkspaceProps) {
  const [xHandle, setXHandle] = useState("Ryven2o");
  const [walletAddr, setWalletAddr] = useState("0x5802d509c6fc216dc25084d3fa69d4ec0f59d955");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [xStats, setXStats] = useState<XLookupResult | null>(null);
  const [onchainStats, setOnchainStats] = useState<OnchainStatsResult | null>(null);

  // Artwork toggle on right 3D card
  const [artworkTab, setArtworkTab] = useState<"stats" | "unity">("stats");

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

  // 3D tilt card interaction state
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{ rx: number; ry: number; sx: number; sy: number; active: boolean }>({
    rx: 0,
    ry: 0,
    sx: 50,
    sy: 30,
    active: false,
  });

  useEffect(() => {
    if (selectedHandleFromBoard) {
      setXHandle(selectedHandleFromBoard.handle);
      void runLookup(selectedHandleFromBoard.handle, walletAddr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedHandleFromBoard]);

  useEffect(() => {
    if (!quickSearchRequest) return;
    const raw = quickSearchRequest.query.trim();
    if (!raw) return;
    if (isAddress(raw)) {
      setWalletAddr(raw);
      void runLookup(xHandle, raw);
    } else {
      const clean = raw.replace(/^@+/, "");
      setXHandle(clean);
      void runLookup(clean, walletAddr);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quickSearchRequest]);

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

  const effectiveHasStats = contractsDeployed ? hasStatsNft : simStatsMinted;
  const effectiveHasUnity = contractsDeployed ? hasUnityNft : simUnityMinted;

  useEffect(() => {
    onMintStateChange?.({
      contractsDeployed,
      unityTotalMinted,
      effectiveHasStats,
      effectiveHasUnity,
      simUnityMinted,
    });
  }, [contractsDeployed, unityTotalMinted, effectiveHasStats, effectiveHasUnity, simUnityMinted, onMintStateChange]);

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
      setTxStatus(hasStatsNft ? `Stats NFT updated on ${MINT_CHAIN.name}!` : `Ink Unity Stats NFT minted on ${MINT_CHAIN.name}!`);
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
      setArtworkTab("unity");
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
      setArtworkTab("unity");
      setTxStatus(`Unity NFT minted on ${MINT_CHAIN.name}! Welcome to the 1,111.`);
    } catch (err) {
      setTxStatus(err instanceof Error ? err.message : "Unity mint failed");
    } finally {
      setMintingStep(null);
    }
  }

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
    <section id="lookup" className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 sm:py-24 lg:px-10">
      {/* Editorial Section Heading */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#c5abff]">
            Identity &amp; Onchain Mint
          </p>
          <h2 className="section-display mt-3 text-[#fcfaff]">
            Your Ink identity,{" "}
            <span className="text-[#c9afff]">verified onchain.</span>
          </h2>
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
                  onClick={() => setWalletAddr(connectedAddress)}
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
              <span>{loading ? "Checking" : "Verify"}</span>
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

      {/* 2-Column Showcase: Left Stats + 2-Step Mint | Right 3D Tilted NFT Card */}
      {(xStats || onchainStats) && (
        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Left 7 columns: Stats Summary + Two-Step Mint Controls */}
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
                  <h3 className="text-[16px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                    Proof of Ink X Rank {xStats?.handle ? `(@${xStats.handle})` : ""}
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-[#aaa1b7]">20,373 indexed creators</span>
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
                <p className="mt-3 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-4 py-3 text-[13px] text-[#aaa1b7]">
                  <span className="font-mono text-[#fcfaff]">@{xStats?.query || xHandle}</span> is currently unranked
                  on Proof of Ink. You can still mint your Stats NFT with your live Ink Mainnet stats.
                </p>
              )}
            </div>

            {/* Ink Mainnet Onchain Activity */}
            <div className="ink-card rounded-[6px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-[#c9afff]" />
                  <h3 className="text-[16px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                    Ink Mainnet Onchain Activity
                  </h3>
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

                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f5f0ff]/[0.07] pt-3 font-mono text-[11px] text-[#aaa1b7]">
                    <div className="flex flex-wrap gap-3">
                      <span>
                        Tx <strong className="text-[#e2dce9]">{onchainStats.scoreBreakdown.txPoints}</strong>/240
                      </span>
                      <span>
                        Bal <strong className="text-[#e2dce9]">{onchainStats.scoreBreakdown.balancePoints}</strong>/100
                      </span>
                      <span>
                        Age <strong className="text-[#e2dce9]">{onchainStats.scoreBreakdown.agePoints}</strong>/100
                      </span>
                      <span>
                        30d <strong className="text-[#e2dce9]">{onchainStats.scoreBreakdown.momentumPoints}</strong>/60
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {onchainStats.coreTokens.length > 0 ? (
                        onchainStats.coreTokens.map((t) => (
                          <span
                            key={t.symbol}
                            className="rounded-[3px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-1.5 py-0.5 text-[#e2dce9]"
                          >
                            {t.balance} {t.symbol}
                          </span>
                        ))
                      ) : (
                        <span>{onchainStats.dataSources.join(" · ")}</span>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <p className="mt-3 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-4 py-3 text-[13px] text-[#aaa1b7]">
                  Enter an Inkchain wallet address above to pull live onchain stats from Ink Mainnet.
                </p>
              )}
            </div>

            {/* Clean Two-Step Minting Controls */}
            <div id="mint-controls" className="ink-card scroll-mt-24 rounded-[6px] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">
                    Two-Step Onchain Mint
                  </p>
                  <h3 className="mt-1 text-[18px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                    Mint Stats NFT to unlock Unity 1,111
                  </h3>
                </div>
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  {IS_SEPOLIA_MINT && (
                    <span className="rounded-[4px] border border-[#c9afff]/30 bg-[#231b32] px-2 py-0.5 text-[#c9afff]">
                      Ink Sepolia
                    </span>
                  )}
                  <span className="rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] px-2.5 py-0.5 text-[#e2dce9]">
                    {contractsDeployed
                      ? `${unityTotalMinted.toLocaleString()} / 1,111`
                      : simUnityMinted
                        ? "1 / 1,111 (Preview)"
                        : "0 / 1,111"}
                  </span>
                </div>
              </div>

              {!contractsDeployed && (
                <p className="mt-3 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-3.5 py-2.5 text-[12px] text-[#aaa1b7]">
                  <strong className="font-medium text-[#e2dce9]">Interactive Preview Mode:</strong> Contracts are not
                  configured in env yet—test the full two-step unlock flow and live onchain SVG artwork below before{" "}
                  {MINT_CHAIN_LABEL} deploy.
                </p>
              )}

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {/* Step 1 */}
                <button
                  type="button"
                  onClick={handleMintStats}
                  disabled={mintingStep !== null}
                  className="ins-btn-primary flex items-center justify-center gap-2 px-5 py-3 disabled:opacity-60"
                >
                  {mintingStep === "stats" ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : effectiveHasStats ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  <span className="truncate text-[14px]">
                    {contractsDeployed
                      ? effectiveHasStats
                        ? "Step 1: Update Stats NFT"
                        : "Step 1: Mint Stats NFT"
                      : effectiveHasStats
                        ? "Step 1: Stats NFT Minted"
                        : "Step 1: Mint Stats NFT"}
                  </span>
                </button>

                {/* Step 2 */}
                <button
                  type="button"
                  onClick={handleMintUnity}
                  disabled={mintingStep !== null || !effectiveHasStats || effectiveHasUnity}
                  className={`flex items-center justify-center gap-2 rounded-[4px] border px-5 py-3 text-[14px] font-medium transition ${
                    effectiveHasUnity
                      ? "border-[#c9afff]/40 bg-[#231b32] text-[#c9afff]"
                      : effectiveHasStats
                        ? "border-[#c9afff]/45 bg-[#1d1925] text-[#fcfaff] hover:bg-[#282135]"
                        : "cursor-not-allowed border-[#f5f0ff]/[0.09] bg-[#0c0b10] text-[#aaa1b7]/70"
                  }`}
                >
                  {mintingStep === "unity" ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : effectiveHasUnity ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : effectiveHasStats ? (
                    <Unlock className="h-4 w-4 text-[#c9afff]" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  <span className="truncate">
                    {effectiveHasUnity
                      ? "Unity NFT Minted (1 / 1)"
                      : "Step 2: Mint Unity NFT"}
                  </span>
                </button>
              </div>

              {txStatus && (
                <div className="mt-3.5 rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] px-3.5 py-2.5 text-[12px] text-[#e2dce9]">
                  <div>{txStatus}</div>
                  {txHash && (
                    <a
                      href={`${MINT_CHAIN.blockExplorerUrls[0]}/tx/${txHash}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1 inline-flex items-center gap-1 font-mono text-[#c5abff] hover:text-[#e8dfff] hover:underline"
                    >
                      View on {MINT_CHAIN.name} Explorer <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right 5 columns: Interactive 3D Tilted NFT Card + Artwork Toggle */}
          <div className="lg:sticky lg:top-[88px] lg:col-span-5">
            <div className="ink-card rounded-[6px] p-5 sm:p-6">
              {/* Toggle Bar */}
              <div className="flex items-center justify-between gap-2">
                <div className="inline-flex rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] p-0.5">
                  <button
                    type="button"
                    onClick={() => setArtworkTab("stats")}
                    className={`rounded-[3px] px-3 py-1.5 text-[12px] font-medium transition ${
                      artworkTab === "stats"
                        ? "bg-[#231b32] text-[#fcfaff]"
                        : "text-[#aaa1b7] hover:text-[#fcfaff]"
                    }`}
                  >
                    Stats NFT
                  </button>
                  <button
                    type="button"
                    onClick={() => setArtworkTab("unity")}
                    className={`rounded-[3px] px-3 py-1.5 text-[12px] font-medium transition ${
                      artworkTab === "unity"
                        ? "bg-[#231b32] text-[#fcfaff]"
                        : "text-[#aaa1b7] hover:text-[#fcfaff]"
                    }`}
                  >
                    Unity Collection
                  </button>
                </div>

                <span className="font-mono text-[11px] text-[#c5abff]">
                  {artworkTab === "stats"
                    ? effectiveHasStats
                      ? "Minted"
                      : "Live Preview"
                    : effectiveHasUnity
                      ? "Minted"
                      : effectiveHasStats
                        ? "Unlocked"
                        : "Stats Gated"}
                </span>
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
                      src={artworkTab === "stats" ? statsSvgDataUri : unitySvgDataUri}
                      alt={
                        artworkTab === "stats"
                          ? "Ink Unity Stats NFT Onchain Artwork"
                          : "Unity 1,111 Collection Onchain Artwork"
                      }
                      className={`block h-auto w-full rounded-[8px] transition duration-300 ${
                        artworkTab === "unity" && !effectiveHasStats ? "opacity-65 grayscale-[25%]" : "opacity-100"
                      }`}
                    />

                    {artworkTab === "unity" && !effectiveHasStats && (
                      <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#0c0b10]/45 backdrop-blur-[2px]">
                        <div className="flex items-center gap-1.5 rounded-[4px] border border-[#f5f0ff]/[0.16] bg-[#141219]/95 px-3 py-1.5 font-mono text-[11px] text-[#fcfaff]">
                          <Lock className="h-3.5 w-3.5 text-[#c9afff]" />
                          <span>Mint Stats NFT to unlock</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Metadata strip */}
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#f5f0ff]/[0.08] pt-4 text-center font-mono text-[11px]">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Supply</div>
                  <div className="mt-0.5 text-[#fcfaff]">1,111 Cap</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Renderer</div>
                  <div className="mt-0.5 text-[#fcfaff]">100% Onchain</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-[#aaa1b7]">Gate</div>
                  <div className="mt-0.5 flex items-center justify-center gap-1 text-[#c9afff]">
                    <Layers className="h-3 w-3" /> Stats Pass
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
