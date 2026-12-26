"use client";

import React, { useCallback, useEffect, useState } from "react";
import { MINT_CHAIN, STATS_NFT_ADDRESS, UNITY_NFT_ADDRESS } from "@/lib/contracts";
import { WalletHeader } from "@/components/WalletHeader";
import { HeroSection } from "@/components/HeroSection";
import { CommunityMarquee } from "@/components/CommunityMarquee";
import { LookupWorkspace, type MintStateSnapshot } from "@/components/LookupWorkspace";
import { CollectionShowcase } from "@/components/CollectionShowcase";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { LeaderboardSection } from "@/components/LeaderboardSection";
import { FinalCtaFooter } from "@/components/FinalCtaFooter";

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

export default function UnityHomePage() {
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);

  const [selectedHandleFromBoard, setSelectedHandleFromBoard] = useState<{
    handle: string;
    seq: number;
  } | null>(null);
  const [quickSearchRequest, setQuickSearchRequest] = useState<{
    query: string;
    seq: number;
  } | null>(null);

  const [mintState, setMintState] = useState<MintStateSnapshot>({
    contractsDeployed: Boolean(STATS_NFT_ADDRESS && UNITY_NFT_ADDRESS),
    unityTotalMinted: 0,
    effectiveHasStats: false,
    effectiveHasUnity: false,
    simUnityMinted: false,
  });

  const getProvider = (): EthereumProvider | null => {
    if (typeof window === "undefined") return null;
    return (window as unknown as { ethereum?: EthereumProvider }).ethereum ?? null;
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
      alert(
        `No browser wallet detected. Install MetaMask, Rabby, or Coinbase Wallet to mint on ${MINT_CHAIN.name}.`
      );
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

  const handleSelectHandle = useCallback((handle: string) => {
    setSelectedHandleFromBoard((prev) => ({ handle, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  const handleQuickSearch = useCallback((query: string) => {
    setQuickSearchRequest((prev) => ({ query, seq: (prev?.seq ?? 0) + 1 }));
  }, []);

  return (
    <div className="min-h-screen bg-[#0c0b10] text-[#fcfaff]">
      <WalletHeader
        connectedAddress={connectedAddress}
        chainId={chainId}
        connecting={connecting}
        onConnect={connectWallet}
        onSwitchInk={switchToInk}
        onQuickSearch={handleQuickSearch}
      />

      <main className="overflow-x-clip lg:pl-[60px]">
        <HeroSection />
        <CommunityMarquee onSelectHandle={handleSelectHandle} />

        <LookupWorkspace
          connectedAddress={connectedAddress}
          chainId={chainId}
          selectedHandleFromBoard={selectedHandleFromBoard}
          quickSearchRequest={quickSearchRequest}
          onConnect={connectWallet}
          onSwitchInk={switchToInk}
          onMintStateChange={setMintState}
        />

        <CollectionShowcase mintState={mintState} />
        <HowItWorksSection />
        <LeaderboardSection onSelectHandle={handleSelectHandle} />
        <FinalCtaFooter onQuickSearch={handleQuickSearch} />
      </main>
    </div>
  );
}
