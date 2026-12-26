"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Fingerprint,
  Lock,
  RefreshCw,
  Search,
  ShieldCheck,
  Unlock,
  Wallet,
} from "lucide-react";
import { formatEther, isAddress } from "viem";
import {
  IS_SEPOLIA_MINT,
  MINT_CHAIN,
} from "@/lib/contracts";
import { CollectionShowcase } from "@/components/CollectionShowcase";
import { CollectionGallery } from "@/components/CollectionGallery";
import {
  buildStatsHref,
  useUnity,
  type WalletGateStatus,
} from "@/components/UnityProvider";

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function CollectionWorkspace() {
  const {
    connectedAddress,
    chainId,
    connecting,
    connectWallet,
    switchToInk,
    contractsDeployed,
    effectiveHasStats,
    effectiveHasUnity,
    unityTotalMinted,
    unityMintPrice,
    simUnityMinted,
    mintingStep,
    readWalletGateStatus,
    mintUnity,
  } = useUnity();

  const [txStatus, setTxStatus] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);

  // Manual wallet eligibility check
  const [checkAddrInput, setCheckAddrInput] = useState("");
  const [checkingWallet, setCheckingWallet] = useState(false);
  const [checkedAddress, setCheckedAddress] = useState<string | null>(null);
  const [checkedStatus, setCheckedStatus] = useState<WalletGateStatus | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);

  const isInk = chainId === MINT_CHAIN.id;
  const mintedCount = contractsDeployed
    ? unityTotalMinted
    : simUnityMinted
      ? 1
      : 0;
  const mintPriceDisplay =
    unityMintPrice > 0n ? `${formatEther(unityMintPrice)} ETH` : "Free (+ gas)";

  async function handleMintUnity() {
    setTxStatus(null);
    setTxHash(null);
    const res = await mintUnity();
    setTxStatus(res.status);
    setTxHash(res.hash);
  }

  async function handleCheckWallet(e: React.FormEvent) {
    e.preventDefault();
    setCheckError(null);
    const cleaned = checkAddrInput.trim();
    if (!isAddress(cleaned)) {
      setCheckError("Enter a valid 0x EVM wallet address.");
      setCheckedStatus(null);
      setCheckedAddress(null);
      return;
    }

    setCheckedAddress(cleaned);
    if (!contractsDeployed) {
      setCheckedStatus({
        hasStats: effectiveHasStats,
        hasUnity: effectiveHasUnity,
      });
      return;
    }

    setCheckingWallet(true);
    try {
      const status = await readWalletGateStatus(cleaned);
      if (!status) {
        setCheckError(`Unable to read contract state on ${MINT_CHAIN.name}.`);
        setCheckedStatus(null);
      } else {
        setCheckedStatus(status);
      }
    } finally {
      setCheckingWallet(false);
    }
  }

  return (
    <>
      <CollectionShowcase variant="hero" />

      <CollectionGallery />

      {/* Stats-NFT-Gated Mint & Wallet Eligibility Check */}
      <section className="border-t border-[#f5f0ff]/[0.07] py-14 sm:py-20">
        <div className="mx-auto max-w-[1280px] px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left 7 cols: Direct Unity Collection Mint Panel */}
            <div className="ink-card rounded-[6px] p-5 sm:p-7 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#c5abff]">
                    Stats-NFT-Gated Mint
                  </p>
                  <h2 className="mt-1 text-[22px] font-medium tracking-[-0.025em] text-[#fcfaff]">
                    Mint your Unity 1,111 NFT
                  </h2>
                </div>

                <div className="flex items-center gap-2 font-mono text-[11px]">
                  {IS_SEPOLIA_MINT && (
                    <span className="rounded-[4px] border border-[#c9afff]/30 bg-[#231b32] px-2 py-0.5 text-[#c9afff]">
                      Ink Sepolia
                    </span>
                  )}
                  <span className="rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] px-2.5 py-0.5 text-[#e2dce9]">
                    {mintedCount.toLocaleString()} / 1,111
                  </span>
                </div>
              </div>

              {!contractsDeployed && (
                <p className="mt-4 rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] px-3.5 py-2 text-[12px] text-[#aaa1b7]">
                  <strong className="font-medium text-[#e2dce9]">Preview Mode:</strong> Mint a preview Stats NFT on{" "}
                  <Link href="/stats" className="text-[#c5abff] hover:text-[#e8dfff] hover:underline">
                    Stats &amp; Mint
                  </Link>{" "}
                  to test unlocking Unity 1,111.
                </p>
              )}

              {/* Gate Status Grid */}
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#aaa1b7]">
                    Wallet
                  </div>
                  <div className="mt-1 truncate font-mono text-[13px] text-[#fcfaff]">
                    {connectedAddress ? shortAddr(connectedAddress) : "Not connected"}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#aaa1b7]">
                    {connectedAddress
                      ? isInk
                        ? MINT_CHAIN.name
                        : "Wrong network"
                      : "Connect to mint"}
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#aaa1b7]">
                    Stats NFT Gate
                  </div>
                  <div
                    className={`mt-1 flex items-center gap-1.5 text-[13px] font-medium ${
                      effectiveHasStats ? "text-[#c9afff]" : "text-[#fcfaff]"
                    }`}
                  >
                    {effectiveHasStats ? (
                      <>
                        <Unlock className="h-3.5 w-3.5 shrink-0 text-[#c9afff]" />
                        <span>Verified</span>
                      </>
                    ) : (
                      <>
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#aaa1b7]" />
                        <span>Required</span>
                      </>
                    )}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#aaa1b7]">
                    {effectiveHasStats ? "Stats balance > 0" : "Mint Stats NFT first"}
                  </div>
                </div>

                <div className="rounded-[4px] border border-[#f5f0ff]/[0.08] bg-[#0c0b10] p-3.5">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#aaa1b7]">
                    Allocation &amp; Price
                  </div>
                  <div className="mt-1 text-[13px] font-medium text-[#fcfaff]">
                    {effectiveHasUnity ? "Minted (1 / 1)" : mintPriceDisplay}
                  </div>
                  <div className="mt-0.5 font-mono text-[11px] text-[#aaa1b7]">
                    1 per wallet
                  </div>
                </div>
              </div>

              {/* Action Row */}
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                {contractsDeployed && !connectedAddress ? (
                  <button
                    type="button"
                    onClick={connectWallet}
                    disabled={connecting}
                    className="ins-btn-primary inline-flex flex-1 items-center justify-center gap-2 px-5 py-3 disabled:opacity-60"
                  >
                    <Wallet className="h-4 w-4" />
                    <span>{connecting ? "Connecting..." : "Connect wallet to mint"}</span>
                  </button>
                ) : contractsDeployed && !isInk ? (
                  <button
                    type="button"
                    onClick={switchToInk}
                    className="ins-btn-primary inline-flex flex-1 items-center justify-center gap-2 px-5 py-3"
                  >
                    <span>Switch to {MINT_CHAIN.name}</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleMintUnity}
                    disabled={mintingStep !== null || !effectiveHasStats || effectiveHasUnity}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-[4px] border px-5 py-3 text-[14px] font-medium transition ${
                      effectiveHasUnity
                        ? "border-[#c9afff]/40 bg-[#231b32] text-[#c9afff]"
                        : effectiveHasStats
                          ? "ins-btn-primary border-transparent"
                          : "cursor-not-allowed border-[#f5f0ff]/[0.09] bg-[#0c0b10] text-[#aaa1b7]/70"
                    }`}
                  >
                    {mintingStep === "unity" ? (
                      <RefreshCw className="h-4 w-4 animate-spin" />
                    ) : effectiveHasUnity ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : effectiveHasStats ? (
                      <Unlock className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    <span>
                      {effectiveHasUnity
                        ? "Unity NFT Minted (1 / 1)"
                        : effectiveHasStats
                          ? "Mint Unity NFT"
                          : "Stats NFT Required to Mint"}
                    </span>
                  </button>
                )}

                <Link
                  href="/stats"
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 text-[14px] ${
                    !effectiveHasStats ? "ins-btn-primary" : "ins-btn-raised"
                  }`}
                >
                  <Fingerprint className="h-4 w-4" />
                  <span>{effectiveHasStats ? "Update Stats NFT" : "Mint Stats NFT"}</span>
                </Link>
              </div>

              {txStatus && (
                <div className="mt-4 rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] px-3.5 py-2.5 text-[12px] text-[#e2dce9]">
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

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[#f5f0ff]/[0.07] pt-4 text-[12px] text-[#aaa1b7]">
                <span>Tiers, gating rules, and verified contracts live in Docs.</span>
                <Link
                  href="/docs"
                  className="ins-link-secondary inline-flex items-center gap-1 text-[12px]"
                >
                  Read docs <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            {/* Right 5 cols: Wallet Eligibility Check */}
            <div className="ink-card rounded-[6px] p-5 sm:p-7 lg:col-span-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#c9afff]" />
                <h2 className="text-[18px] font-medium tracking-[-0.02em] text-[#fcfaff]">
                  Check wallet eligibility
                </h2>
              </div>
              <p className="mt-2 text-[13px] text-[#aaa1b7]">
                Check if any wallet holds a Stats NFT pass and can mint.
              </p>

              <form onSubmit={handleCheckWallet} className="mt-4 space-y-3">
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="collection-wallet-check"
                      className="text-[12px] text-[#aaa1b7]"
                    >
                      Wallet address
                    </label>
                    {connectedAddress && (
                      <button
                        type="button"
                        onClick={() => setCheckAddrInput(connectedAddress)}
                        className="font-mono text-[11px] text-[#c5abff] transition hover:text-[#e8dfff]"
                      >
                        Use connected
                      </button>
                    )}
                  </div>
                  <input
                    id="collection-wallet-check"
                    type="text"
                    value={checkAddrInput}
                    onChange={(e) => setCheckAddrInput(e.target.value)}
                    placeholder="0x..."
                    className="h-[42px] w-full rounded-[4px] border border-[#2e2938] bg-[#0c0b10] px-3.5 font-mono text-[13px] text-[#fcfaff] placeholder-[#aaa1b7]/65 outline-none transition focus:border-[#c9afff]/65"
                  />
                </div>

                <button
                  type="submit"
                  disabled={checkingWallet}
                  className="ins-btn-raised flex h-[40px] w-full items-center justify-center gap-2 text-[13px] disabled:opacity-60"
                >
                  {checkingWallet ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Search className="h-3.5 w-3.5 text-[#c9afff]" />
                  )}
                  <span>{checkingWallet ? "Checking onchain..." : "Check eligibility"}</span>
                </button>
              </form>

              {checkError && (
                <p className="mt-3 rounded-[4px] border border-red-400/30 bg-red-500/10 px-3 py-2 text-[12px] text-red-200">
                  {checkError}
                </p>
              )}

              {checkedAddress && checkedStatus && (
                <div className="mt-4 rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] p-3.5">
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] text-[#aaa1b7]">
                    <span>{shortAddr(checkedAddress)}</span>
                    <span className="text-[#c5abff]">
                      {contractsDeployed ? MINT_CHAIN.name : "Preview Mode"}
                    </span>
                  </div>

                  <div className="mt-2.5 space-y-1.5 text-[13px]">
                    <div className="flex items-center justify-between">
                      <span className="text-[#aaa1b7]">Stats NFT Pass</span>
                      <span
                        className={
                          checkedStatus.hasStats ? "font-medium text-[#c9afff]" : "text-[#e2dce9]"
                        }
                      >
                        {checkedStatus.hasStats ? "Held" : "Not minted"}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[#aaa1b7]">Unity 1,111 Mint</span>
                      <span className="text-[#e2dce9]">
                        {checkedStatus.hasUnity
                          ? "Already minted"
                          : checkedStatus.hasStats
                            ? "Eligible to mint"
                            : "Locked (needs Stats NFT)"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-3 border-t border-[#f5f0ff]/[0.07] pt-2.5">
                    <Link
                      href={buildStatsHref(checkedAddress)}
                      className="ins-link-secondary inline-flex items-center gap-1 text-[12px]"
                    >
                      Inspect full Ink stats <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Compact Docs Link Strip */}
      <section className="border-t border-[#f5f0ff]/[0.07] py-10 sm:py-12">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-4 px-5 sm:px-8 lg:px-10">
          <p className="text-[14px] text-[#aaa1b7]">
            Looking for tier ranges, scoring details, or verified contracts?
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/docs" className="ins-link-secondary inline-flex items-center gap-1.5">
              Read docs <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link href="/leaderboard" className="ins-link-secondary">
              View leaderboard
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
