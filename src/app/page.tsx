"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown } from "lucide-react";
import { MINT_CHAIN } from "@/lib/contracts";
import { WalletHeader } from "@/components/WalletHeader";
import { LookupWorkspace } from "@/components/LookupWorkspace";
import { LeaderboardSection } from "@/components/LeaderboardSection";
import { ManifestoSection } from "@/components/ManifestoSection";

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

export default function UnityHomePage() {
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [selectedHandleFromBoard, setSelectedHandleFromBoard] = useState<string | null>(null);

  const getProvider = (): EthereumProvider | null => {
    if (typeof window === "undefined") return null;
    return ((window as unknown as { ethereum?: EthereumProvider }).ethereum ?? null);
  };

  const switchToInk = useCallback(async () => {
    const eth = getProvider();
    if (!eth) return;
    try {
      await eth.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: MINT_CHAIN.chainIdHex }],
      });
      setChainId(MINT_CHAIN.id);
    } catch (err: unknown) {
      const code = (err as { code?: number })?.code;
      if (code === 4902) {
        await eth.request({
          method: "wallet_addEthereumChain",
          params: [
            {
              chainId: MINT_CHAIN.chainIdHex,
              chainName: MINT_CHAIN.name,
              nativeCurrency: MINT_CHAIN.nativeCurrency,
              rpcUrls: MINT_CHAIN.rpcUrls,
              blockExplorerUrls: MINT_CHAIN.blockExplorerUrls,
            },
          ],
        });
        setChainId(MINT_CHAIN.id);
      }
    }
  }, []);

  const connectWallet = useCallback(async () => {
    const eth = getProvider();
    if (!eth) {
      alert(`No browser wallet detected. Install MetaMask, Rabby, or Coinbase Wallet to mint on ${MINT_CHAIN.name}.`);
      return;
    }
    setConnecting(true);
    try {
      const accounts = (await eth.request({ method: "eth_requestAccounts" })) as string[];
      if (accounts?.[0]) setConnectedAddress(accounts[0]);
      const cidHex = (await eth.request({ method: "eth_chainId" })) as string;
      const cid = parseInt(cidHex, 16);
      setChainId(cid);
      if (cid !== MINT_CHAIN.id) {
        await switchToInk();
      }
    } finally {
      setConnecting(false);
    }
  }, [switchToInk]);

  useEffect(() => {
    const eth = getProvider();
    if (!eth) return;
    const onAccountsChanged = (accs: unknown) => {
      const list = accs as string[];
      setConnectedAddress(list?.[0] ?? null);
    };
    const onChainChanged = (cidHex: unknown) => {
      if (typeof cidHex === "string") setChainId(parseInt(cidHex, 16));
    };
    eth.on?.("accountsChanged", onAccountsChanged);
    eth.on?.("chainChanged", onChainChanged);
    return () => {
      eth.removeListener?.("accountsChanged", onAccountsChanged);
      eth.removeListener?.("chainChanged", onChainChanged);
    };
  }, []);

  return (
    <div id="top" className="min-h-screen">
      <WalletHeader
        connectedAddress={connectedAddress}
        chainId={chainId}
        connecting={connecting}
        onConnect={connectWallet}
        onSwitchInk={switchToInk}
      />

      {/* Hero */}
      <section className="mx-auto max-w-[1376px] px-5 pb-2 pt-16 text-center sm:px-8 sm:pt-24">
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#aaa1b7]">
          Ink community · 1,111 supply
        </p>

        <h1 className="hero-display mx-auto mt-5 max-w-4xl text-[#f5f0ff]">
          Your Ink stats,{" "}
          <span className="text-[#c9afff]">onchain.</span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[#aaa1b7] sm:text-lg">
          Enter your X handle and Inkchain wallet to see your contributor rank and live onchain footprint. Mint
          your Stats NFT to unlock the 1,111-supply <span className="text-[#f5f0ff]">Unity</span> collection.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#lookup"
            className="ink-glow-btn inline-flex items-center gap-2 rounded-[8px] px-5 py-2.5 text-sm font-medium transition"
          >
            Check my Ink stats <ArrowDown className="h-4 w-4" />
          </a>
          <a
            href="#leaderboard"
            className="rounded-[8px] border border-[#2e2938] bg-[#141219] px-5 py-2.5 text-sm font-medium text-[#f5f0ff] transition hover:bg-[#211b2c]"
          >
            Explore leaderboard
          </a>
        </div>
      </section>

      <LookupWorkspace
        connectedAddress={connectedAddress}
        chainId={chainId}
        selectedHandleFromBoard={selectedHandleFromBoard}
        onConnect={connectWallet}
        onSwitchInk={switchToInk}
      />

      <LeaderboardSection onSelectHandle={(h) => setSelectedHandleFromBoard(h)} />

      <ManifestoSection />

      <footer className="border-t border-[#2e2938] py-10 text-center font-mono text-[11px] tracking-wide text-[#aaa1b7]">
        Unity · Built for the Ink community on Ink Mainnet (chain ID 57073)
      </footer>
    </div>
  );
}
