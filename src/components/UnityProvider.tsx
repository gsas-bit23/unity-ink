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
import { MINT } from "@/lib/mint";
import {
  MINT_CHAIN,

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
  unityTotalMinted: number | null;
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

  const [unityTotalMinted, setUnityTotalMinted] = useState<number | null>(null);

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
    let cancelled = false;
    const readSupply = async () => {
      try {
        const totalSupply = await inkPublicClient.readContract({
          address: MINT.contract,
          abi: [{
            type: "function",
            name: "totalSupply",
            stateMutability: "view",
            inputs: [],
            outputs: [{ type: "uint256" }],
          }],
          functionName: "totalSupply",
        });
        if (!cancelled) setUnityTotalMinted(Number(totalSupply));
      } catch {
        if (!cancelled) setUnityTotalMinted(null);
      }
    };
    void readSupply();
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") void readSupply();
    }, 30000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);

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
