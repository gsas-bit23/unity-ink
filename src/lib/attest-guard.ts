import type { XSessionPayload } from "./x-auth";
import type { XBindingStore } from "./x-bindings";
import type { XLookupResult } from "./x-data";
import type { OnchainStatsResult } from "./onchain";

export const STATS_MINT_CLOSED_STATUS = 410 as const;
export const STATS_MINT_CLOSED_ERROR = "Stats NFT minting is closed" as const;

export interface AttestPayload {
  xHandle: string;
  xGlobalRank: number;
  xInkRank: number;
  xInkScore: number;
  onchainTxCount: number;
  onchainScore: number;
  unityPowerScore: number;
}

export interface AttestSuccessResult {
  ok: true;
  status: 200;
  body: {
    mode: "attested";
    deadline: number;
    signature: `0x${string}`;
    payload: AttestPayload;
  };
}

export interface AttestErrorResult {
  ok: false;
  status: number;
  error: string;
}

export type AttestResult = AttestSuccessResult | AttestErrorResult;

export interface ExecuteAttestationDeps {
  xOAuthConfigured: boolean;
  sessionSecret: string | null;
  verifySession: (token: string | undefined | null, secret: string) => XSessionPayload | null;
  store: XBindingStore | null;
  attestationSignerPk: `0x${string}` | "" | undefined;
  statsNftAddress: `0x${string}` | "" | undefined;
  chainId: number;
  lookupXHandle: (handle: string) => XLookupResult;
  fetchInkOnchainStats: (address: string) => Promise<OnchainStatsResult>;
  nowSec?: number;
}

export interface ExecuteAttestationInput {
  sessionCookie: string | undefined | null;
  address: string | undefined;
  nonce: number | undefined;
}

/**
 * Unity Stats NFT minting is permanently closed on Ink Mainnet (0 minted).
 * Fails closed unconditionally without signing or reading private keys.
 */
export async function executeAttestation(
  _deps?: ExecuteAttestationDeps,
  _input?: ExecuteAttestationInput
): Promise<AttestResult> {
  return {
    ok: false,
    status: STATS_MINT_CLOSED_STATUS,
    error: STATS_MINT_CLOSED_ERROR,
  };
}
