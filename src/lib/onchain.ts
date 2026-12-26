import { isAddress, formatEther, formatUnits } from "viem";

const INK_RPCS = [
  process.env.INK_RPC_URL || "https://rpc-gel.inkonchain.com",
  "https://rpc-qnd.inkonchain.com",
];

const CORE_TOKENS = [
  { symbol: "WETH", address: "0x4200000000000000000000000000000000000006", decimals: 18 },
  { symbol: "USDC.e", address: "0xF1815bd50389c46847f0Bda824eC8da914045D14", decimals: 6 },
  { symbol: "USDC", address: "0x2D270e6886d130D724215A266106e6832161EAEd", decimals: 6 },
  { symbol: "USDT0", address: "0x0200C29006150606B650577BBE7B6248F58470c1", decimals: 6 },
] as const;

export interface TokenHolding {
  symbol: string;
  address: string;
  balance: string;
}

export interface OnchainStatsResult {
  address: string;
  chainId: 57073;
  chainName: "Ink Mainnet";
  isContract: boolean;
  ethBalance: string;
  ethBalanceWei: string;
  txCount: number;
  txs30d: number | null;
  txs90d: number | null;
  tokenTransfers: number | null;
  gasUsed: string | null;
  tokensCount: number;
  coreTokens: TokenHolding[];
  firstSeenAt: string | null;
  activeDays: number | null;
  latestBlock: number;
  onchainScore: number; // 0 - 500
  onchainTier: "Genesis" | "Architect" | "Builder" | "Voyager" | "Explorer";
  rankBracket: string;
  estimatedPercentile: number;
  dataSources: string[];
  scoreBreakdown: {
    txPoints: number;
    balancePoints: number;
    agePoints: number;
    momentumPoints: number;
  };
}

async function rpcCall<T = string>(method: string, params: unknown[]): Promise<T> {
  let lastError: unknown;
  for (const url of INK_RPCS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
        signal: AbortSignal.timeout(7000),
      });
      if (!res.ok) continue;
      const data = (await res.json()) as { result?: T; error?: { message: string } };
      if (data.error) throw new Error(data.error.message);
      if (data.result !== undefined) return data.result;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError ?? new Error("Ink RPC request failed");
}

function toHexBlock(n: number): string {
  return "0x" + Math.max(1, n).toString(16);
}

async function findFirstActiveBlock(address: string, latestBlock: number): Promise<number | null> {
  try {
    let low = 1;
    let high = latestBlock;
    // 7 binary search steps narrow ~65M blocks down to ~500k blocks (~6 days precision) in <250ms
    for (let i = 0; i < 7; i++) {
      const mid = Math.floor((low + high) / 2);
      const hexNonce = await rpcCall<string>("eth_getTransactionCount", [address, toHexBlock(mid)]);
      if (Number(BigInt(hexNonce)) > 0) {
        high = mid;
      } else {
        low = mid + 1;
      }
    }
    return high;
  } catch {
    return null;
  }
}

async function tryBlockscoutEnrichment(address: string): Promise<{
  tokenTransfers: number | null;
  gasUsed: string | null;
  tokensCount: number | null;
  ok: boolean;
}> {
  try {
    const [countersRes, tokensRes] = await Promise.all([
      fetch(`https://explorer.inkonchain.com/api/v2/addresses/${address}/counters`, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(2500),
      }),
      fetch(`https://explorer.inkonchain.com/api/v2/addresses/${address}/tokens?type=ERC-20,ERC-721,ERC-1155`, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(2500),
      }),
    ]);

    if (!countersRes.ok) return { tokenTransfers: null, gasUsed: null, tokensCount: null, ok: false };
    const counters = (await countersRes.json()) as {
      token_transfers_count?: string;
      gas_usage_count?: string;
    };
    let tokensCount: number | null = null;
    if (tokensRes.ok) {
      const tokensData = (await tokensRes.json()) as { items?: unknown[] };
      if (Array.isArray(tokensData.items)) tokensCount = tokensData.items.length;
    }

    return {
      tokenTransfers: counters.token_transfers_count ? Number(counters.token_transfers_count) : null,
      gasUsed: counters.gas_usage_count ?? null,
      tokensCount,
      ok: true,
    };
  } catch {
    return { tokenTransfers: null, gasUsed: null, tokensCount: null, ok: false };
  }
}

export function classifyOnchainTier(score: number): {
  tier: OnchainStatsResult["onchainTier"];
  rankBracket: string;
  estimatedPercentile: number;
} {
  if (score >= 410) return { tier: "Genesis", rankBracket: "Top 1% (Score-Based Bracket)", estimatedPercentile: 99 };
  if (score >= 310) return { tier: "Architect", rankBracket: "Top 5% (Score-Based Bracket)", estimatedPercentile: 95 };
  if (score >= 200) return { tier: "Builder", rankBracket: "Top 15% (Score-Based Bracket)", estimatedPercentile: 85 };
  if (score >= 90) return { tier: "Voyager", rankBracket: "Top 40% (Score-Based Bracket)", estimatedPercentile: 60 };
  return { tier: "Explorer", rankBracket: "Emerging (Score-Based Bracket)", estimatedPercentile: 25 };
}

export async function fetchInkOnchainStats(rawAddress: string): Promise<OnchainStatsResult> {
  if (!isAddress(rawAddress)) {
    throw new Error("Invalid EVM wallet address");
  }
  const address = rawAddress.toLowerCase();
  const dataSources = ["Ink Mainnet RPC (Chain 57073)"];

  const [balHex, nonceHex, codeHex, blockHex, blockscout] = await Promise.all([
    rpcCall<string>("eth_getBalance", [address, "latest"]),
    rpcCall<string>("eth_getTransactionCount", [address, "latest"]),
    rpcCall<string>("eth_getCode", [address, "latest"]),
    rpcCall<string>("eth_blockNumber", []),
    tryBlockscoutEnrichment(address),
  ]);

  if (blockscout.ok) dataSources.push("Ink Blockscout Explorer");

  const ethBalanceWei = BigInt(balHex);
  const ethBalanceNum = Number(formatEther(ethBalanceWei));
  const txCount = Number(BigInt(nonceHex));
  const isContract = codeHex !== "0x" && codeHex.length > 2;
  const latestBlock = Number(BigInt(blockHex));

  // Query core ERC-20 balances in parallel
  const paddedAddr = address.slice(2).padStart(64, "0");
  const balanceOfData = "0x70a08231" + paddedAddr;
  const tokenResults = await Promise.all(
    CORE_TOKENS.map(async (tok) => {
      try {
        const res = await rpcCall<string>("eth_call", [{ to: tok.address, data: balanceOfData }, "latest"]);
        const raw = res && res !== "0x" ? BigInt(res) : 0n;
        return {
          symbol: tok.symbol,
          address: tok.address,
          raw,
          balance: formatUnits(raw, tok.decimals),
        };
      } catch {
        return { symbol: tok.symbol, address: tok.address, raw: 0n, balance: "0" };
      }
    })
  );

  const nonZeroCoreTokens = tokenResults
    .filter((t) => t.raw > 0n)
    .map((t) => ({ symbol: t.symbol, address: t.address, balance: Number(t.balance).toFixed(4) }));

  // Historical activity via Ink archive RPC (1s block time => 30d = 2,592,000 blocks, 90d = 7,776,000 blocks)
  let txs30d: number | null = null;
  let txs90d: number | null = null;
  let firstSeenAt: string | null = null;
  let activeDays: number | null = null;

  if (txCount > 0) {
    const [n30, n90, firstBlock] = await Promise.all([
      latestBlock > 2_592_000
        ? rpcCall<string>("eth_getTransactionCount", [address, toHexBlock(latestBlock - 2_592_000)]).catch(() => null)
        : Promise.resolve(null),
      latestBlock > 7_776_000
        ? rpcCall<string>("eth_getTransactionCount", [address, toHexBlock(latestBlock - 7_776_000)]).catch(() => null)
        : Promise.resolve(null),
      findFirstActiveBlock(address, latestBlock),
    ]);

    if (n30) txs30d = Math.max(0, txCount - Number(BigInt(n30)));
    if (n90) txs90d = Math.max(0, txCount - Number(BigInt(n90)));

    if (firstBlock) {
      dataSources.push("Ink Archive History");
      try {
        const blk = await rpcCall<{ timestamp?: string }>("eth_getBlockByNumber", [toHexBlock(firstBlock), false]);
        if (blk?.timestamp) {
          const tsMs = Number(BigInt(blk.timestamp)) * 1000;
          firstSeenAt = new Date(tsMs).toISOString().slice(0, 10);
          activeDays = Math.max(1, Math.floor((Date.now() - tsMs) / 86_400_000));
        }
      } catch {
        // ignore block timestamp fetch errors
      }
    }
  }

  // Transparent 0-500 Onchain Ink Score
  const txPoints = txCount > 0 ? Math.min(240, Math.round((Math.log10(txCount + 1) / Math.log10(2000)) * 240)) : 0;
  const tokenBonus = Math.min(35, (blockscout.tokensCount ?? nonZeroCoreTokens.length) * 12);
  const ethPoints = ethBalanceNum > 0 ? Math.min(65, Math.round((Math.log10(ethBalanceNum * 1000 + 1) / Math.log10(2000)) * 65)) : 0;
  const balancePoints = Math.min(100, ethPoints + tokenBonus);
  const agePoints = activeDays ? Math.min(100, Math.round((Math.min(activeDays, 365) / 365) * 100)) : 0;
  const momentumPoints = txs30d && txs30d > 0 ? Math.min(60, Math.round((Math.log10(txs30d + 1) / Math.log10(150)) * 60)) : 0;

  const onchainScore = Math.min(500, txPoints + balancePoints + agePoints + momentumPoints);
  const { tier, rankBracket, estimatedPercentile } = classifyOnchainTier(onchainScore);

  return {
    address,
    chainId: 57073,
    chainName: "Ink Mainnet",
    isContract,
    ethBalance: ethBalanceNum < 0.0001 && ethBalanceNum > 0 ? ethBalanceNum.toFixed(6) : ethBalanceNum.toFixed(4),
    ethBalanceWei: ethBalanceWei.toString(),
    txCount,
    txs30d,
    txs90d,
    tokenTransfers: blockscout.tokenTransfers,
    gasUsed: blockscout.gasUsed,
    tokensCount: blockscout.tokensCount ?? nonZeroCoreTokens.length,
    coreTokens: nonZeroCoreTokens,
    firstSeenAt,
    activeDays,
    latestBlock,
    onchainScore,
    onchainTier: tier,
    rankBracket,
    estimatedPercentile,
    dataSources,
    scoreBreakdown: {
      txPoints,
      balancePoints,
      agePoints,
      momentumPoints,
    },
  };
}
