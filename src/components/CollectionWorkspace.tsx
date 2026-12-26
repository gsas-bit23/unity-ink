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
import { MintPhasesSection } from "@/components/MintPhasesSection";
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

      {/* Two-phase mint on OpenSea Studio Drop + live WL eligibility checker */}
      <MintPhasesSection checkerId="collection-wl-checker" />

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
