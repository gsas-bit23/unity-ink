"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createPublicClient, createWalletClient, custom, http, isAddress } from "viem";
import {
  MINT_CHAIN,
  MINT_CHAIN_LABEL,
  MAINNET_STATS_NFT_ADDRESS,
  MAINNET_UNITY_NFT_ADDRESS,
  UNITY_COLLECTION_ABI,
  UNITY_STATS_ABI,
} from "@/lib/contracts";

interface EthereumProvider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  on?: (event: string, listener: (...args: unknown[]) => void) => void;
  removeListener?: (event: string, listener: (...args: unknown[]) => void) => void;
}

export interface MintActionResult {
  ok: boolean;
  status: string | null;
  hash: string | null;
}

export interface WalletGateStatus {
  hasStats: boolean;
  hasUnity: boolean;
}

export interface UnityContextValue {
  connectedAddress: string | null;
  chainId: number | null;
  connecting: boolean;
  connectWallet: () => Promise<void>;
  switchToInk: () => Promise<void>;
  contractsDeployed: boolean;
  hasStatsNft: boolean;
  hasUnityNft: boolean;
  simStatsMinted: boolean;
  simUnityMinted: boolean;
  effectiveHasStats: boolean;
  effectiveHasUnity: boolean;
  unityTotalMinted: number;
  unityMintPrice: bigint;
  mintingStep: "stats" | "unity" | null;
  refreshContractState: () => Promise<void>;
  readWalletGateStatus: (address: string) => Promise<WalletGateStatus | null>;
  signPersonalMessage: (message: string) => Promise<`0x${string}`>;
  mintStats: () => Promise<MintActionResult>;
  mintUnity: () => Promise<MintActionResult>;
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

  // Stats NFT is live on the mint chain (Ink Mainnet) once its mainnet address is configured.
  const contractsDeployed = Boolean(MAINNET_STATS_NFT_ADDRESS);
  const unityCollectionDeployed = Boolean(MAINNET_UNITY_NFT_ADDRESS);
  const [hasStatsNft, setHasStatsNft] = useState(false);
  const [hasUnityNft, setHasUnityNft] = useState(false);
  const [unityTotalMinted, setUnityTotalMinted] = useState<number>(0);
  const [unityMintPrice, setUnityMintPrice] = useState<bigint>(0n);

  // Interactive preview simulation when contracts are not yet deployed
  const [simStatsMinted, setSimStatsMinted] = useState(false);
  const [simUnityMinted, setSimUnityMinted] = useState(false);
  const [mintingStep, setMintingStep] = useState<"stats" | "unity" | null>(null);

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

  const readWalletGateStatus = useCallback(
    async (address: string): Promise<WalletGateStatus | null> => {
      if (!contractsDeployed || !isAddress(address)) return null;
      try {
        const statsBal = await inkPublicClient.readContract({
          address: MAINNET_STATS_NFT_ADDRESS as `0x${string}`,
          abi: UNITY_STATS_ABI,
          functionName: "balanceOf",
          args: [address as `0x${string}`],
        });
        let unityMinted = false;
        if (unityCollectionDeployed) {
          try {
            unityMinted = Boolean(
              await inkPublicClient.readContract({
                address: MAINNET_UNITY_NFT_ADDRESS as `0x${string}`,
                abi: UNITY_COLLECTION_ABI,
                functionName: "hasMinted",
                args: [address as `0x${string}`],
              }),
            );
          } catch {
            unityMinted = false;
          }
        }
        return {
          hasStats: statsBal > 0n,
          hasUnity: unityMinted,
        };
      } catch {
        return null;
      }
    },
    [contractsDeployed]
  );

  const refreshContractState = useCallback(async () => {
    if (!contractsDeployed) return;
    try {
      if (unityCollectionDeployed) {
        const [totalMinted, price] = await Promise.all([
          inkPublicClient.readContract({
            address: MAINNET_UNITY_NFT_ADDRESS as `0x${string}`,
            abi: UNITY_COLLECTION_ABI,
            functionName: "totalMinted",
          }),
          inkPublicClient.readContract({
            address: MAINNET_UNITY_NFT_ADDRESS as `0x${string}`,
            abi: UNITY_COLLECTION_ABI,
            functionName: "mintPrice",
          }),
        ]);
        setUnityTotalMinted(Number(totalMinted));
        setUnityMintPrice(price);
      }

      if (connectedAddress && isAddress(connectedAddress)) {
        const gate = await readWalletGateStatus(connectedAddress);
        if (gate) {
          setHasStatsNft(gate.hasStats);
          setHasUnityNft(gate.hasUnity);
        }
      } else {
        setHasStatsNft(false);
        setHasUnityNft(false);
      }
    } catch {
      // ignore read failures when contracts aren't deployed on current rpc
    }
  }, [contractsDeployed, unityCollectionDeployed, connectedAddress, readWalletGateStatus]);

  useEffect(() => {
    void refreshContractState();
  }, [refreshContractState]);

  const effectiveHasStats = contractsDeployed ? hasStatsNft : simStatsMinted;
  const effectiveHasUnity = contractsDeployed ? hasUnityNft : simUnityMinted;

  const signPersonalMessage = useCallback(
    async (message: string): Promise<`0x${string}`> => {
      const eth = getProvider();
      if (!eth) {
        throw new Error(`No browser wallet detected. Install MetaMask, Rabby, or Coinbase Wallet.`);
      }
      if (!connectedAddress || !isAddress(connectedAddress)) {
        throw new Error("Connect your wallet first.");
      }
      const walletClient = createWalletClient({
        transport: custom(eth as Parameters<typeof custom>[0]),
      });
      return walletClient.signMessage({
        account: connectedAddress as `0x${string}`,
        message,
      });
    },
    [connectedAddress]
  );

  const mintStats = useCallback(
    async (): Promise<MintActionResult> => {
      if (!contractsDeployed) {
        return {
          ok: false,
          status: "Mainnet Stats NFT launching soon. Check back here to mint your Unity Stats NFT on Ink Mainnet.",
          hash: null,
        };
      }
      if (!connectedAddress) {
        await connectWallet();
        return { ok: false, status: null, hash: null };
      }
      if (chainId !== MINT_CHAIN.id) {
        await switchToInk();
        return { ok: false, status: null, hash: null };
      }

      try {
        setMintingStep("stats");
        const eth = (window as unknown as { ethereum?: unknown }).ethereum;
        if (!eth) throw new Error("No browser wallet found");

        const nonce = await inkPublicClient.readContract({
          address: MAINNET_STATS_NFT_ADDRESS as `0x${string}`,
          abi: UNITY_STATS_ABI,
          functionName: "nonces",
          args: [connectedAddress as `0x${string}`],
        });

        const attestResponse = await fetch("/api/attest", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            address: connectedAddress,
            nonce: Number(nonce),
          }),
        });
        const attestRes = (await attestResponse.json()) as {
          error?: string;
          deadline?: number;
          signature?: `0x${string}`;
          payload?: {
            xHandle: string;
            xGlobalRank: number;
            xInkRank: number;
            xInkScore: number;
            onchainTxCount: number;
            onchainScore: number;
            unityPowerScore: number;
          };
        };

        if (!attestResponse.ok || attestRes.error || !attestRes.payload || !attestRes.signature) {
          throw new Error(attestRes.error || "Attestation failed");
        }

        const walletClient = createWalletClient({
          transport: custom(eth as Parameters<typeof custom>[0]),
        });

        const fn = hasStatsNft ? "updateStats" : "mintStats";
        const hash = await walletClient.writeContract({
          account: connectedAddress as `0x${string}`,
          chain: null,
          address: MAINNET_STATS_NFT_ADDRESS as `0x${string}`,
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
            BigInt(attestRes.deadline ?? 0),
            attestRes.signature,
          ],
        });

        const status = hasStatsNft
          ? `Stats NFT updated on ${MINT_CHAIN.name}!`
          : `Ink Unity Stats NFT minted on ${MINT_CHAIN.name}!`;
        setHasStatsNft(true);
        void refreshContractState();
        return { ok: true, status, hash };
      } catch (err) {
        return {
          ok: false,
          status: err instanceof Error ? err.message : "Transaction cancelled or failed",
          hash: null,
        };
      } finally {
        setMintingStep(null);
      }
    },
    [
      contractsDeployed,
      connectedAddress,
      chainId,
      connectWallet,
      switchToInk,
      hasStatsNft,
      refreshContractState,
    ]
  );

  const mintUnity = useCallback(async (): Promise<MintActionResult> => {
    if (!effectiveHasStats) {
      return {
        ok: false,
        status: "Mint your Ink Unity Stats NFT first to unlock the Unity 1,111 collection.",
        hash: null,
      };
    }

    if (!contractsDeployed) {
      setMintingStep("unity");
      await new Promise((r) => setTimeout(r, 650));
      setSimUnityMinted(true);
      setMintingStep(null);
      return {
        ok: true,
        status: `Preview simulation: Unity #1 / 1,111 minted! Ready for ${MINT_CHAIN_LABEL} contract deployment.`,
        hash: null,
      };
    }

    if (!connectedAddress) {
      await connectWallet();
      return { ok: false, status: null, hash: null };
    }
    if (chainId !== MINT_CHAIN.id) {
      await switchToInk();
      return { ok: false, status: null, hash: null };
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
        address: MAINNET_UNITY_NFT_ADDRESS as `0x${string}`,
        abi: UNITY_COLLECTION_ABI,
        functionName: "mint",
        value: unityMintPrice,
      });

      setHasUnityNft(true);
      void refreshContractState();
      return {
        ok: true,
        status: `Unity NFT minted on ${MINT_CHAIN.name}! Welcome to the 1,111.`,
        hash,
      };
    } catch (err) {
      return {
        ok: false,
        status: err instanceof Error ? err.message : "Unity mint failed",
        hash: null,
      };
    } finally {
      setMintingStep(null);
    }
  }, [
    effectiveHasStats,
    contractsDeployed,
    connectedAddress,
    chainId,
    connectWallet,
    switchToInk,
    unityMintPrice,
    refreshContractState,
  ]);

  const value = useMemo<UnityContextValue>(
    () => ({
      connectedAddress,
      chainId,
      connecting,
      connectWallet,
      switchToInk,
      contractsDeployed,
      hasStatsNft,
      hasUnityNft,
      simStatsMinted,
      simUnityMinted,
      effectiveHasStats,
      effectiveHasUnity,
      unityTotalMinted,
      unityMintPrice,
      mintingStep,
      refreshContractState,
      readWalletGateStatus,
      signPersonalMessage,
      mintStats,
      mintUnity,
    }),
    [
      connectedAddress,
      chainId,
      connecting,
      connectWallet,
      switchToInk,
      contractsDeployed,
      hasStatsNft,
      hasUnityNft,
      simStatsMinted,
      simUnityMinted,
      effectiveHasStats,
      effectiveHasUnity,
      unityTotalMinted,
      unityMintPrice,
      mintingStep,
      refreshContractState,
      readWalletGateStatus,
      signPersonalMessage,
      mintStats,
      mintUnity,
    ]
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
