"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, Sparkles } from "lucide-react";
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
      <section className="mx-auto max-w-7xl px-4 pb-6 pt-14 text-center sm:px-6 lg:px-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#7132F5]/40 bg-[#7132F5]/12 px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-[#D4BFFF]">
          <Sparkles className="h-3.5 w-3.5 text-[#9B6BFF]" />
          Ink Mainnet Community Hub · 1,111 Supply
        </div>

        <h1 className="mx-auto mt-6 max-w-4xl text-4xl font-bold tracking-tight text-white sm:text-6xl">
          One Chain. One Community.{" "}
          <span className="bg-gradient-to-r from-[#8B5CF6] via-[#C084FC] to-[#7132F5] bg-clip-text text-transparent">
            Unity.
          </span>
        </h1>

        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
          Verify your X Ink contributor rank across 20,373 creators and your live Ink Mainnet onchain footprint. Mint
          your onchain Stats NFT to unlock the 1,111-supply <strong className="text-white">Unity</strong> collection.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="#lookup"
            className="ink-glow-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition"
          >
            Check My Ink Stats <ArrowDown className="h-4 w-4" />
          </a>
          <a
            href="#leaderboard"
            className="rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-zinc-200 transition hover:border-[#7132F5]/60 hover:text-white"
          >
            Explore Leaderboard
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

      <footer className="border-t border-white/10 py-8 text-center font-mono text-xs text-zinc-500">
        UNITY // BUILT FOR THE INK COMMUNITY ON INK MAINNET (CHAIN ID 57073)
      </footer>
    </div>
  );
}
