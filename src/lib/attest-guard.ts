import { encodeAbiParameters, isAddress, keccak256, parseAbiParameters } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import type { XSessionPayload } from "./x-auth";
import type { XBindingStore } from "./x-bindings";
import type { XLookupResult } from "./x-data";
import type { OnchainStatsResult } from "./onchain";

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
 * Pure, testable attestation guard and signer.
 * Never accepts a client-supplied xHandle; always derives the handle from the
 * verified X session cookie after checking the 1:1 wallet binding in the store.
 * Fails closed (503) whenever X OAuth, binding storage, or signing config is missing.
 */
export async function executeAttestation(
  deps: ExecuteAttestationDeps,
  input: ExecuteAttestationInput
): Promise<AttestResult> {
  if (!deps.xOAuthConfigured || !deps.sessionSecret) {
    return { ok: false, status: 503, error: "X verification is not configured" };
  }
  if (!deps.attestationSignerPk || !deps.statsNftAddress) {
    return { ok: false, status: 503, error: "Attestation signing is not configured" };
  }
  if (!deps.store) {
    return { ok: false, status: 503, error: "Wallet binding storage is not configured" };
  }

  const session = deps.verifySession(input.sessionCookie, deps.sessionSecret);
  if (!session) {
    return { ok: false, status: 401, error: "Connect X first" };
  }

  const address = (input.address || "").trim();
  if (!isAddress(address)) {
    return { ok: false, status: 400, error: "Invalid wallet address" };
  }

  const nonce = Number(input.nonce || 0);
  if (!Number.isInteger(nonce) || nonce < 0) {
    return { ok: false, status: 400, error: "Invalid nonce" };
  }

  let binding;
  try {
    binding = await deps.store.getByXUserId(session.xUserId);
  } catch {
    return { ok: false, status: 503, error: "Binding storage is temporarily unavailable" };
  }

  if (!binding) {
    return { ok: false, status: 403, error: "Link your wallet to your X account first" };
  }

  if (binding.wallet.toLowerCase() !== address.toLowerCase()) {
    return {
      ok: false,
      status: 403,
      error: "This X account is linked to a different wallet",
    };
  }

  const [xStats, onchainStats] = await Promise.all([
    Promise.resolve(deps.lookupXHandle(session.username)),
    deps.fetchInkOnchainStats(address),
  ]);

  const unityPowerScore = Math.min(1000, xStats.xNormalizedScore + onchainStats.onchainScore);
  const payload: AttestPayload = {
    xHandle: xStats.handle,
    xGlobalRank: xStats.global?.rank ?? 0,
    xInkRank: xStats.inkOnly?.rank ?? 0,
    xInkScore: Math.max(xStats.global?.inkScore ?? 0, xStats.inkOnly?.inkScore ?? 0),
    onchainTxCount: onchainStats.txCount,
    onchainScore: onchainStats.onchainScore,
    unityPowerScore,
  };

  const account = privateKeyToAccount(deps.attestationSignerPk);
  const nowSec = deps.nowSec ?? Math.floor(Date.now() / 1000);
  const deadline = nowSec + 15 * 60;
  const digest = keccak256(
    encodeAbiParameters(
      parseAbiParameters(
        "uint256, address, address, string, uint32, uint32, uint64, uint64, uint32, uint32, uint256, uint256"
      ),
      [
        BigInt(deps.chainId),
        deps.statsNftAddress,
        address,
        payload.xHandle,
        payload.xGlobalRank,
        payload.xInkRank,
        BigInt(payload.xInkScore),
        BigInt(payload.onchainTxCount),
        payload.onchainScore,
        payload.unityPowerScore,
        BigInt(nonce),
        BigInt(deadline),
      ]
    )
  );
  const signature = await account.signMessage({ message: { raw: digest } });

  return {
    ok: true,
    status: 200,
    body: {
      mode: "attested",
      deadline,
      signature,
      payload,
    },
  };
}
