export const INK_MAINNET = {
  id: 57073,
  chainIdHex: "0xdef1",
  name: "Ink Mainnet",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://rpc-gel.inkonchain.com", "https://rpc-qnd.inkonchain.com"],
  blockExplorerUrls: ["https://explorer.inkonchain.com"],
} as const;

export const INK_SEPOLIA = {
  id: 763373,
  chainIdHex: "0xba5ed",
  name: "Ink Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: ["https://rpc-gel-sepolia.inkonchain.com"],
  blockExplorerUrls: ["https://explorer-sepolia.inkonchain.com"],
} as const;

/** Chain where the Unity contracts are deployed / mints happen. Stats always come from Ink Mainnet. */
// Unity launches on Ink Mainnet (57073).
// The Vercel project env still carries the old Ink Sepolia (763373) value, so it is pinned here.
export const MINT_CHAIN_ID: number = INK_MAINNET.id;
export const MINT_CHAIN = MINT_CHAIN_ID === INK_SEPOLIA.id ? INK_SEPOLIA : INK_MAINNET;
export const IS_SEPOLIA_MINT = MINT_CHAIN.id === INK_SEPOLIA.id;
export const MINT_CHAIN_LABEL = IS_SEPOLIA_MINT ? "Ink Sepolia Testnet" : "Ink Mainnet";

export const STATS_NFT_ADDRESS = (process.env.NEXT_PUBLIC_STATS_NFT_ADDRESS || "") as `0x${string}` | "";
export const UNITY_NFT_ADDRESS = (process.env.NEXT_PUBLIC_UNITY_NFT_ADDRESS || "") as `0x${string}` | "";

export const UNITY_STATS_ABI = [
  {
    type: "function",
    name: "mintStats",
    stateMutability: "nonpayable",
    inputs: [
      { name: "xHandle", type: "string" },
      { name: "xGlobalRank", type: "uint32" },
      { name: "xInkRank", type: "uint32" },
      { name: "xInkScore", type: "uint64" },
      { name: "onchainTxCount", type: "uint64" },
      { name: "onchainScore", type: "uint32" },
      { name: "unityPowerScore", type: "uint32" },
      { name: "deadline", type: "uint256" },
      { name: "signature", type: "bytes" },
    ],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
  {
    type: "function",
    name: "updateStats",
    stateMutability: "nonpayable",
    inputs: [
      { name: "xHandle", type: "string" },
      { name: "xGlobalRank", type: "uint32" },
      { name: "xInkRank", type: "uint32" },
      { name: "xInkScore", type: "uint64" },
      { name: "onchainTxCount", type: "uint64" },
      { name: "onchainScore", type: "uint32" },
      { name: "unityPowerScore", type: "uint32" },
      { name: "deadline", type: "uint256" },
      { name: "signature", type: "bytes" },
    ],
    outputs: [],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "tokenOfOwner",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "nonces",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "totalMinted",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

export const UNITY_COLLECTION_ABI = [
  {
    type: "function",
    name: "mint",
    stateMutability: "payable",
    inputs: [],
    outputs: [{ name: "tokenId", type: "uint256" }],
  },
  {
    type: "function",
    name: "totalMinted",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "MAX_SUPPLY",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "mintOpen",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "mintPrice",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "hasMinted",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;

/**
 * Contracts deployed on Ink Sepolia during testing. They must never be treated as
 * live Ink Mainnet contracts, even if an environment variable still points at them.
 */
const INK_SEPOLIA_TEST_ADDRESSES = new Set([
  "0xd3b16975deadae0792c05482228f6764cfd6ac08", // UnityStatsNFT (Ink Sepolia)
  "0xf6f03a7796a3a9d9a97c817cfeb74e3759f65c51", // UnityCollection (Ink Sepolia)
]);

function mainnetAddressOrEmpty(addr: string): `0x${string}` | "" {
  if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) return "";
  if (!IS_SEPOLIA_MINT && INK_SEPOLIA_TEST_ADDRESSES.has(addr.toLowerCase())) return "";
  return addr as `0x${string}`;
}

/** Unity Stats NFT address on the mint chain, or "" when it is not deployed there yet. */
export const MAINNET_STATS_NFT_ADDRESS = mainnetAddressOrEmpty(STATS_NFT_ADDRESS);
/** Unity Collection address on the mint chain, or "" when it is not deployed there yet. */
export const MAINNET_UNITY_NFT_ADDRESS = mainnetAddressOrEmpty(UNITY_NFT_ADDRESS);
/** True once the Unity Stats NFT is live on the mint chain. */
export const STATS_NFT_LIVE = Boolean(MAINNET_STATS_NFT_ADDRESS);
