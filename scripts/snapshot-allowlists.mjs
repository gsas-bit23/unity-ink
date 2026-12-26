#!/usr/bin/env node
/**
 * Unity allowlist snapshot (Ink Mainnet, chain 57073)
 *
 * Rebuilds the OpenSea Studio Drop allowlist CSVs from live on-chain data:
 *   Phase 1 (GTD / Priority FCFS): holders of WIRED, QUOTRONS, Templars of the Storm,
 *            THINKERS_ and Primordia. Each wallet appears strictly once, no matter how
 *            many NFTs or how many of the 5 collections it holds.
 *   Phase 2 (Stats NFT FCFS): holders of the Unity Stats NFT on Ink Mainnet
 *            (pass --stats 0x... or set STATS_NFT_ADDRESS / NEXT_PUBLIC_STATS_NFT_ADDRESS).
 *
 * How holders are found: every ERC-721 Transfer event since each contract was deployed is
 * replayed (the last transfer of each token decides its current owner), then each candidate
 * wallet is re-checked with balanceOf() so the list only contains wallets that hold >= 1 now.
 * Burn / zero addresses are removed.
 *
 * Usage:
 *   node scripts/snapshot-allowlists.mjs                 # Phase 1 (+ Phase 2 if a stats address is given)
 *   node scripts/snapshot-allowlists.mjs --stats 0x...   # also snapshot Phase 2
 *   node scripts/snapshot-allowlists.mjs --out <dir>     # output directory
 *   node scripts/snapshot-allowlists.mjs --exclude-contracts   # drop contract wallets (marketplaces, vaults)
 *
 * Output (default: /workspace/unity-collection-art/opensea-drop):
 *   allowlist-phase1-gtd-top5.csv, allowlist-phase1-summary.json,
 *   allowlist-phase2-stats-nft.csv, allowlist-phase2-summary.json (when Phase 2 runs)
 */
import { createPublicClient, http, fallback, parseAbi, getAddress, formatEther } from "viem";
import { ink } from "viem/chains";
import fs from "node:fs";
import path from "node:path";

const CHAIN_ID = 57073;
const RPCS = (process.env.INK_RPC_URLS || "https://rpc-qnd.inkonchain.com,https://rpc-gel.inkonchain.com").split(",");
const LOG_RANGE = 10_000n; // rpc-qnd allows up to 10,000 blocks per eth_getLogs call
const TRANSFER_TOPIC = "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const BURN = new Set([
  "0x0000000000000000000000000000000000000000",
  "0x000000000000000000000000000000000000dead",
]);

export const TOP5 = [
  { key: "WIRED", name: "WIRED", address: "0x7c701c0148e0e965065aa05e008ac9341e6efc6c", opensea: "https://opensea.io/collection/wiredonink" },
  { key: "QUOTRONS", name: "QUOTRONS", address: "0x69b56842c64bbeaa58a7b7659761059e34147be1", opensea: "https://opensea.io/collection/quotrons404" },
  { key: "TEMPLARS", name: "Templars of the Storm", address: "0x46625e7de9894d83fca49e79cb53b5c25550ce99", opensea: "https://opensea.io/collection/templars-of-the-storm" },
  { key: "THINKERS", name: "THINKERS_", address: "0xf0eb4d1ee2278b0874fb68af83e6443c04af7300", opensea: "https://opensea.io/collection/thinkerclub" },
  { key: "PRIMORDIA", name: "Primordia", address: "0xcf485f69af7c7e797335279727263d1caade2134", opensea: "https://opensea.io/collection/primordiaink" },
];

const args = process.argv.slice(2);
const argVal = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args[i + 1] : undefined; };
const OUT_DIR = argVal("--out") || "/workspace/unity-collection-art/opensea-drop";
const EXCLUDE_CONTRACTS = args.includes("--exclude-contracts");
const STATS_ADDR = argVal("--stats") || process.env.STATS_NFT_ADDRESS || process.env.NEXT_PUBLIC_STATS_NFT_ADDRESS || "";
const CACHE_DIR = argVal("--cache") || path.join(OUT_DIR, ".snapshot-cache");

const client = createPublicClient({
  chain: ink,
  transport: fallback(RPCS.map((u) => http(u, { retryCount: 5, retryDelay: 800, timeout: 60_000 })), { rank: false }),
});
const abi = parseAbi([
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function balanceOf(address) view returns (uint256)",
  "function ownerOf(uint256) view returns (address)",
]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function withRetry(fn, label, tries = 8) {
  let err;
  for (let i = 0; i < tries; i++) {
    try { return await fn(); } catch (e) { err = e; await sleep(500 * (i + 1)); }
  }
  throw new Error(`${label}: ${err?.shortMessage || err?.message || err}`);
}

async function deploymentBlock(address, latest) {
  let lo = 0n, hi = latest;
  while (lo < hi) {
    const mid = (lo + hi) / 2n;
    const code = await withRetry(() => client.getCode({ address, blockNumber: mid }), "getCode");
    if (code && code !== "0x") hi = mid; else lo = mid + 1n;
  }
  return lo;
}

/** Replay Transfer logs; returns Map tokenId -> current owner (lowercase). Uses an on-disk cache per contract. */
async function currentOwners(address, latest) {
  fs.mkdirSync(CACHE_DIR, { recursive: true });
  const cacheFile = path.join(CACHE_DIR, `${address.toLowerCase()}.json`);
  let state = { nextBlock: null, owners: {} };
  if (fs.existsSync(cacheFile)) state = JSON.parse(fs.readFileSync(cacheFile, "utf8"));
  let from = state.nextBlock !== null ? BigInt(state.nextBlock) : await deploymentBlock(address, latest);
  const owners = new Map(Object.entries(state.owners));
  const started = from;
  // Fetch CONCURRENCY ranges in parallel, but apply them strictly in block order.
  const CONCURRENCY = Number(process.env.SNAPSHOT_CONCURRENCY || 12);
  let sinceSave = 0n;
  while (from <= latest) {
    const ranges = [];
    let f = from;
    for (let i = 0; i < CONCURRENCY && f <= latest; i++) {
      const t = f + LOG_RANGE - 1n > latest ? latest : f + LOG_RANGE - 1n;
      ranges.push([f, t]);
      f = t + 1n;
    }
    const batches = await Promise.all(
      ranges.map(([a, b]) =>
        withRetry(
          () => client.request({ method: "eth_getLogs", params: [{ address, topics: [TRANSFER_TOPIC], fromBlock: `0x${a.toString(16)}`, toBlock: `0x${b.toString(16)}` }] }),
          `getLogs ${address} ${a}-${b}`,
        ),
      ),
    );
    for (const logs of batches) {
      logs.sort((a, b) => Number(BigInt(a.blockNumber) - BigInt(b.blockNumber)) || Number(BigInt(a.logIndex) - BigInt(b.logIndex)));
      for (const l of logs) {
        if (l.topics.length !== 4) continue; // ERC-721 Transfer has indexed tokenId
        owners.set(BigInt(l.topics[3]).toString(), `0x${l.topics[2].slice(26)}`.toLowerCase());
      }
    }
    sinceSave += f - from;
    from = f;
    if (sinceSave >= 500_000n || from > latest) {
      fs.writeFileSync(cacheFile, JSON.stringify({ nextBlock: from.toString(), owners: Object.fromEntries(owners) }));
      sinceSave = 0n;
      process.stderr.write(`  ${address} scanned to ${from}/${latest}\n`);
    }
  }
  return owners;
}

async function multicallBalance(token, wallets) {
  const out = new Map();
  const size = 200;
  for (let i = 0; i < wallets.length; i += size) {
    const chunk = wallets.slice(i, i + size);
    const res = await withRetry(
      () => client.multicall({ contracts: chunk.map((w) => ({ address: token, abi, functionName: "balanceOf", args: [w] })), allowFailure: true }),
      "multicall balanceOf",
    );
    res.forEach((r, j) => out.set(chunk[j], r.status === "success" ? r.result : null));
  }
  return out;
}

async function snapshotCollection(col, latest) {
  const address = getAddress(col.address);
  const [name, symbol] = await Promise.all([
    withRetry(() => client.readContract({ address, abi, functionName: "name" }), "name"),
    withRetry(() => client.readContract({ address, abi, functionName: "symbol" }), "symbol"),
  ]);
  process.stderr.write(`Scanning ${col.name} (${address})...\n`);
  const owners = await currentOwners(address, latest);
  const candidates = [...new Set([...owners.values()])].filter((w) => !BURN.has(w));
  const balances = await multicallBalance(address, candidates);
  const holders = candidates.filter((w) => (balances.get(w) ?? 0n) > 0n);
  const burned = [...owners.values()].filter((w) => BURN.has(w)).length;
  return { ...col, address, onchainName: name, onchainSymbol: symbol, tokensTracked: owners.size, tokensInBurnAddresses: burned, holders: holders.sort() };
}

async function isContract(w) {
  const code = await withRetry(() => client.getCode({ address: w }), "getCode");
  return Boolean(code && code !== "0x");
}

function writeCsv(file, wallets) {
  // OpenSea Studio allowlist: one wallet address per line (plain list / single-column CSV, no header needed).
  fs.writeFileSync(file, wallets.map((w) => getAddress(w)).join("\n") + "\n");
}

async function main() {
  const chainId = await client.getChainId();
  if (chainId !== CHAIN_ID) throw new Error(`RPC is chain ${chainId}, expected Ink Mainnet ${CHAIN_ID}`);
  const latest = await client.getBlockNumber();
  const block = await client.getBlock({ blockNumber: latest });
  fs.mkdirSync(OUT_DIR, { recursive: true });

  const results = [];
  for (const col of TOP5) results.push(await snapshotCollection(col, latest));

  const membership = new Map(); // wallet -> [collection names]
  for (const r of results) for (const w of r.holders) membership.set(w, [...(membership.get(w) || []), r.name]);
  let union = [...membership.keys()].sort();

  const contractFlags = new Map();
  for (const w of union) contractFlags.set(w, await isContract(w));
  const contractWallets = union.filter((w) => contractFlags.get(w));
  if (EXCLUDE_CONTRACTS) union = union.filter((w) => !contractFlags.get(w));

  const sumPerCollection = results.reduce((s, r) => s + r.holders.length, 0);
  const overlap = sumPerCollection - membership.size;
  const multi = [...membership.values()].filter((v) => v.length > 1).length;

  const csvPath = path.join(OUT_DIR, "allowlist-phase1-gtd-top5.csv");
  writeCsv(csvPath, union);

  const summary = {
    phase: "Phase 1 - GTD (Priority FCFS), 1 WL spot per wallet",
    chain: { name: "Ink Mainnet", chainId: CHAIN_ID },
    snapshotBlock: Number(latest),
    snapshotTimeUtc: new Date(Number(block.timestamp) * 1000).toISOString(),
    rule: "Holding >= 1 NFT from any of the Top 5 collections grants exactly 1 WL spot per wallet; holding more NFTs or holding across several collections still gives 1 WL only.",
    contractsExcluded: EXCLUDE_CONTRACTS,
    collections: results.map((r) => ({
      name: r.name,
      address: r.address,
      onchainName: r.onchainName,
      onchainSymbol: r.onchainSymbol,
      standard: "ERC-721",
      opensea: r.opensea,
      explorer: `https://explorer.inkonchain.com/token/${r.address}`,
      tokensTracked: r.tokensTracked,
      tokensInBurnAddresses: r.tokensInBurnAddresses,
      uniqueHolders: r.holders.length,
      contractHolders: r.holders.filter((w) => contractFlags.get(w)).length,
    })),
    sumOfPerCollectionHolders: sumPerCollection,
    walletsInMoreThanOneCollection: multi,
    overlapCount: overlap,
    contractWalletsInUnion: contractWallets.length,
    contractWallets: contractWallets.map((w) => getAddress(w)),
    totalDeduplicatedUniqueWallets: union.length,
    allowlistCsv: csvPath,
  };
  fs.writeFileSync(path.join(OUT_DIR, "allowlist-phase1-summary.json"), JSON.stringify(summary, null, 2) + "\n");
  console.log(JSON.stringify({ ...summary, contractWallets: `${contractWallets.length} (see summary file)` }, null, 2));

  // Phase 2: Unity Stats NFT holders on Ink Mainnet (only if deployed there)
  if (STATS_ADDR && /^0x[0-9a-fA-F]{40}$/.test(STATS_ADDR)) {
    const stats = getAddress(STATS_ADDR);
    const code = await client.getCode({ address: stats });
    if (!code || code === "0x") {
      console.log(`Phase 2 skipped: no contract at ${stats} on Ink Mainnet (Unity Stats NFT not deployed there yet).`);
    } else {
      const r = await snapshotCollection({ key: "STATS", name: "Unity Stats NFT", address: stats, opensea: "" }, latest);
      let holders = r.holders;
      if (EXCLUDE_CONTRACTS) { const keep = []; for (const w of holders) if (!(await isContract(w))) keep.push(w); holders = keep; }
      const p2 = path.join(OUT_DIR, "allowlist-phase2-stats-nft.csv");
      writeCsv(p2, holders);
      const phase1 = new Set(union);
      const s2 = {
        phase: "Phase 2 - Stats NFT FCFS, 1 WL spot per wallet",
        chain: { name: "Ink Mainnet", chainId: CHAIN_ID },
        snapshotBlock: Number(latest),
        statsNft: stats,
        uniqueHolders: holders.length,
        alsoInPhase1: holders.filter((w) => phase1.has(w)).length,
        allowlistCsv: p2,
      };
      fs.writeFileSync(path.join(OUT_DIR, "allowlist-phase2-summary.json"), JSON.stringify(s2, null, 2) + "\n");
      console.log(JSON.stringify(s2, null, 2));
    }
  } else {
    console.log("Phase 2 skipped: no Unity Stats NFT address given (use --stats 0x...).");
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
