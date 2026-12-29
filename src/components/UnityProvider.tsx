"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createPublicClient, http } from "viem";
import {
  MINT_CHAIN,
  MAINNET_UNITY_NFT_ADDRESS,
  UNITY_COLLECTION_ABI,
} from "@/lib/contracts";

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

export interface UnityContextValue {
  connectedAddress: string | null;
  chainId: number | null;
  connecting: boolean;
  connectWallet: () => Promise<void>;
  switchToInk: () => Promise<void>;
  unityTotalMinted: number;
}

const UnityContext = createContext<UnityContextValue | null>(null);

const inkPublicClient = createPublicClient({
  transport: http(MINT_CHAIN.rpcUrls[0]),
});

export function buildStatsHref(rawQuery: string): string {
  const cleaned = rawQuery.trim();
  if (!cleaned) return "/stats";
  if (/^0x/i.test(cleaned)) {
    return `/stats?address=${encodeURIComponent(cleaned)}`;
  }
  const handle = cleaned.replace(/^@+/, "");
  if (!handle) return "/stats";
  return `/stats?handle=${encodeURIComponent(handle)}`;
}

function getProvider(): EthereumProvider | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { ethereum?: EthereumProvider }).ethereum ?? null;
}

export function UnityProvider({ children }: { children: React.ReactNode }) {
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [connecting, setConnecting] = useState(false);

  const unityCollectionDeployed = Boolean(MAINNET_UNITY_NFT_ADDRESS);
  const [unityTotalMinted, setUnityTotalMinted] = useState<number>(0);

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
        `No browser wallet detected. Install MetaMask, Rabby, or Coinbase Wallet to connect on ${MINT_CHAIN.name}.`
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

    let cancelled = false;
    const hydrate = async () => {
      try {
        const [accounts, cidHex] = await Promise.all([
          eth.request({ method: "eth_accounts" }) as Promise<string[]>,
          eth.request({ method: "eth_chainId" }) as Promise<string>,
        ]);
        if (cancelled) return;
        if (accounts?.[0]) setConnectedAddress(accounts[0]);
        if (typeof cidHex === "string") setChainId(parseInt(cidHex, 16));
      } catch {
        // Ignore passive hydration failures
      }
    };
    void hydrate();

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
      cancelled = true;
      eth.removeListener?.("accountsChanged", onAccountsChanged);
      eth.removeListener?.("chainChanged", onChainChanged);
    };
  }, []);

  useEffect(() => {
    if (!unityCollectionDeployed) return;
    let cancelled = false;
    void inkPublicClient
      .readContract({
        address: MAINNET_UNITY_NFT_ADDRESS as `0x${string}`,
        abi: UNITY_COLLECTION_ABI,
        functionName: "totalMinted",
      })
      .then((totalMinted) => {
        if (!cancelled) setUnityTotalMinted(Number(totalMinted));
      })
      .catch(() => {
        // Ignore read failures
      });
    return () => {
      cancelled = true;
    };
  }, [unityCollectionDeployed]);

  const value = useMemo<UnityContextValue>(
    () => ({
      connectedAddress,
      chainId,
      connecting,
      connectWallet,
      switchToInk,
      unityTotalMinted,
    }),
    [connectedAddress, chainId, connecting, connectWallet, switchToInk, unityTotalMinted]
  );

  return <UnityContext.Provider value={value}>{children}</UnityContext.Provider>;
}

export function useUnity(): UnityContextValue {
  const ctx = useContext(UnityContext);
  if (!ctx) {
    throw new Error("useUnity must be used inside UnityProvider");
  }
  return ctx;
}
