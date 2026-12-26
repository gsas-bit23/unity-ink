/**
 * Top 5 Ink Mainnet NFT collections whose holders qualify for
 * Phase 1 — GTD (Priority FCFS) of the Unity 1,111 Collection.
 *
 * Addresses verified on Ink Mainnet (chain 57073) by reading name()/symbol()
 * on-chain and matching each contract to its OpenSea collection page.
 */
export interface PartnerCollection {
  key: string;
  name: string;
  symbol: string;
  address: `0x${string}`;
  openseaUrl: string;
}

export const PARTNER_COLLECTIONS: readonly PartnerCollection[] = [
  {
    key: "wired",
    name: "WIRED",
    symbol: "WIRED",
    address: "0x7c701C0148E0e965065AA05E008AC9341E6eFC6c",
    openseaUrl: "https://opensea.io/collection/wiredonink",
  },
  {
    key: "quotrons",
    name: "QUOTRONS",
    symbol: "QUOTRON",
    address: "0x69b56842c64bBEAa58A7B7659761059E34147Be1",
    openseaUrl: "https://opensea.io/collection/quotrons404",
  },
  {
    key: "templars",
    name: "Templars of the Storm",
    symbol: "TONADO",
    address: "0x46625E7de9894D83fca49E79cB53B5C25550cE99",
    openseaUrl: "https://opensea.io/collection/templars-of-the-storm",
  },
  {
    key: "thinkers",
    name: "THINKERS_",
    symbol: "THINK",
    address: "0xf0Eb4D1EE2278b0874fb68Af83E6443c04AF7300",
    openseaUrl: "https://opensea.io/collection/thinkerclub",
  },
  {
    key: "primordia",
    name: "Primordia",
    symbol: "PRIM",
    address: "0xCf485F69af7C7E797335279727263d1Caade2134",
    openseaUrl: "https://opensea.io/collection/primordiaink",
  },
] as const;

export const PARTNER_COLLECTION_NAMES = PARTNER_COLLECTIONS.map((c) => c.name).join(", ");

export const OPENSEA_DROP_URL = process.env.NEXT_PUBLIC_OPENSEA_DROP_URL || "";

/** Minimal ERC-721 read ABI used by the eligibility checker. */
export const BALANCE_OF_ABI = [
  {
    type: "function",
    name: "balanceOf",
    stateMutability: "view",
    inputs: [{ name: "owner", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
] as const;
