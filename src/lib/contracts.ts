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
export const MINT_CHAIN_ID = Number(process.env.NEXT_PUBLIC_MINT_CHAIN_ID || "57073");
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
