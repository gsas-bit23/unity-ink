"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ExternalLink, Search, ShieldCheck, Wallet, XCircle } from "lucide-react";
import { isAddress } from "viem";
import { useUnity } from "@/components/UnityProvider";
import { PARTNER_COLLECTIONS } from "@/lib/partnerCollections";

interface CollectionResult {
  key: string;
  name: string;
  address: string;
  balance: number;
}

interface WlResult {
  address: string;
  blockNumber: number;
  collections: CollectionResult[];
  heldCollections: string[];
  phase1Eligible: boolean;
  statsNftLive: boolean;
  statsBalance: number | null;
  phase2Eligible: boolean;
}

function shortAddr(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function WlEligibilityChecker({
  compact = false,
  id = "wl-checker",
}: {
  compact?: boolean;
  id?: string;
}) {
  const { connectedAddress, connectWallet, connecting } = useUnity();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<WlResult | null>(null);
  const lastAuto = useRef<string | null>(null);

  const check = useCallback(async (addr: string) => {
    const cleaned = addr.trim();
    if (!isAddress(cleaned)) {
      setError("Enter a valid 0x wallet address.");
      setResult(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/wl-check?address=${cleaned}`, { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Could not check this wallet right now.");
        setResult(null);
      } else {
        setResult(data as WlResult);
      }
    } catch {
      setError("Could not check this wallet right now. Please try again.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto-check the connected wallet.
  useEffect(() => {
    if (connectedAddress && lastAuto.current !== connectedAddress) {
      lastAuto.current = connectedAddress;
      setInput(connectedAddress);
      void check(connectedAddress);
    }
  }, [connectedAddress, check]);

  const inputId = `${id}-address`;

  return (
    <div id={id} className={`ink-card rounded-[6px] ${compact ? "p-5 sm:p-6" : "p-5 sm:p-7"}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#c9afff]" />
          <h2 className={`${compact ? "text-[18px]" : "text-[22px]"} font-medium tracking-[-0.02em] text-[#fcfaff]`}>
            WL eligibility checker
          </h2>
        </div>
        <span className="rounded-[4px] border border-[#c9afff]/30 bg-[#231b32] px-2 py-0.5 font-mono text-[11px] text-[#c9afff]">
          Live on Ink Mainnet
        </span>
      </div>
      <p className="mt-2 text-[13px] leading-[1.6] text-[#aaa1b7]">
        Connect your wallet or paste any 0x address. We read your NFT balances live on Ink Mainnet to see if you
        qualify for Phase 1 (GTD / Priority FCFS) or Phase 2 (Stats NFT FCFS).
      </p>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void check(input);
        }}
        className="mt-4 flex flex-col gap-2.5 sm:flex-row"
      >
        <label htmlFor={inputId} className="sr-only">
          Wallet address
        </label>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#aaa1b7]" />
          <input
            id={inputId}
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder="0x wallet address"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] py-2.5 pl-9 pr-3 font-mono text-[13px] text-[#fcfaff] outline-none transition placeholder:text-[#aaa1b7]/60 focus:border-[#c9afff]/50"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="ins-btn-primary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-[14px] disabled:opacity-60"
        >
          {loading ? "Checking..." : "Check eligibility"}
        </button>
        {!connectedAddress && (
          <button
            type="button"
            onClick={connectWallet}
            disabled={connecting}
            className="ins-btn-raised inline-flex items-center justify-center gap-2 px-4 py-2.5 text-[14px] disabled:opacity-60"
          >
            <Wallet className="h-4 w-4" />
            {connecting ? "Connecting..." : "Connect wallet"}
          </button>
        )}
      </form>

      {connectedAddress && (
        <button
          type="button"
          onClick={() => {
            setInput(connectedAddress);
            void check(connectedAddress);
          }}
          className="mt-2 font-mono text-[11px] text-[#c5abff] transition hover:text-[#e8dfff]"
        >
          Check connected wallet {shortAddr(connectedAddress)}
        </button>
      )}

      {error && (
        <p role="alert" className="mt-3 rounded-[4px] border border-[#f5f0ff]/[0.1] bg-[#0c0b10] px-3.5 py-2 text-[12px] text-[#e2dce9]">
          {error}
        </p>
      )}

      {result && (
        <div className="mt-5 space-y-3" data-testid="wl-result">
          <div className="font-mono text-[11px] text-[#aaa1b7]">
            Result for <span className="text-[#e2dce9]">{shortAddr(result.address)}</span> · Ink Mainnet block{" "}
            {result.blockNumber.toLocaleString()}
          </div>

          {/* Phase 1 */}
          <div
            className={`rounded-[4px] border p-3.5 ${
              result.phase1Eligible ? "border-[#c9afff]/40 bg-[#231b32]" : "border-[#f5f0ff]/[0.08] bg-[#0c0b10]"
            }`}
          >
            <div className="flex items-start gap-2">
              {result.phase1Eligible ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#c9afff]" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#aaa1b7]" />
              )}
              <div>
                <div className="text-[14px] font-medium text-[#fcfaff]">
                  {result.phase1Eligible ? "Phase 1: GTD / Priority FCFS (1 WL spot)" : "Phase 1: Not eligible"}
                </div>
                <p className="mt-1 text-[12px] leading-[1.55] text-[#aaa1b7]">
                  {result.phase1Eligible ? (
                    <>
                      Holds <span className="text-[#e2dce9]">{result.heldCollections.join(", ")}</span>. This wallet
                      gets 1 WL spot in Phase 1.
                    </>
                  ) : (
                    <>This wallet does not hold any of the Top 5 Ink collections.</>
                  )}
                </p>
              </div>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {result.collections.map((c) => {
                const partner = PARTNER_COLLECTIONS.find((p) => p.key === c.key);
                return (
                  <div
                    key={c.key}
                    className="flex items-center justify-between gap-2 rounded-[4px] border border-[#f5f0ff]/[0.07] bg-[#0c0b10] px-2.5 py-1.5 text-[12px]"
                  >
                    <a
                      href={partner?.openseaUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#e2dce9] hover:text-[#c9afff]"
                    >
                      {c.name} <ExternalLink className="h-3 w-3 opacity-60" />
                    </a>
                    <span className={`font-mono ${c.balance > 0 ? "text-[#c9afff]" : "text-[#aaa1b7]"}`}>
                      {c.balance > 0 ? `${c.balance} held` : "0"}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-2.5 text-[11px] leading-[1.5] text-[#aaa1b7]">
              1 WL max per wallet, no matter how many NFTs you hold or how many of the 5 collections you hold.
            </p>
          </div>

          {/* Phase 2 */}
          <div
            className={`rounded-[4px] border p-3.5 ${
              result.phase2Eligible ? "border-[#c9afff]/40 bg-[#231b32]" : "border-[#f5f0ff]/[0.08] bg-[#0c0b10]"
            }`}
          >
            <div className="flex items-start gap-2">
              {result.phase2Eligible ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#c9afff]" />
              ) : (
                <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#aaa1b7]" />
              )}
              <div>
                <div className="text-[14px] font-medium text-[#fcfaff]">
                  {!result.statsNftLive
                    ? "Phase 2: Stats NFT FCFS (1 WL spot)"
                    : result.phase2Eligible
                      ? "Phase 2: Stats NFT FCFS (1 WL spot)"
                      : "Phase 2: Not eligible yet"}
                </div>
                <p className="mt-1 text-[12px] leading-[1.55] text-[#aaa1b7]">
                  {!result.statsNftLive ? (
                    <>
                      Mainnet Stats NFT launching soon. Once it is live, holding a Unity Stats NFT gives this wallet 1
                      FCFS spot in Phase 2.
                    </>
                  ) : result.phase2Eligible ? (
                    <>Holds a Unity Stats NFT. This wallet gets 1 FCFS spot in Phase 2.</>
                  ) : (
                    <>
                      No Unity Stats NFT on this wallet yet.{" "}
                      <Link href="/stats" className="text-[#c5abff] hover:underline">
                        Mint your Stats NFT
                      </Link>
                      .
                    </>
                  )}
                </p>
              </div>
            </div>
          </div>

          {!result.phase1Eligible && !result.phase2Eligible && (
            <p className="text-[12px] leading-[1.55] text-[#aaa1b7]">
              Not on the allowlist yet. Hold at least 1 NFT from WIRED, QUOTRONS, Templars of the Storm, THINKERS_ or
              Primordia for Phase 1, or mint a Unity Stats NFT for Phase 2.
            </p>
          )}

          <p className="flex items-center gap-1 text-[11px] text-[#aaa1b7]">
            Both phases are first come, first served on the OpenSea Studio Drop. <ArrowRight className="h-3 w-3" />
          </p>
        </div>
      )}
    </div>
  );
}
