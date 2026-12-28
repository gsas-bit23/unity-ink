import { NextRequest, NextResponse } from "next/server";
import { lookupXHandle } from "@/lib/x-data";
import { fetchInkOnchainStats } from "@/lib/onchain";
import { MAINNET_STATS_NFT_ADDRESS as STATS_NFT_ADDRESS, MINT_CHAIN } from "@/lib/contracts";
import {
  UNITY_X_SESSION_COOKIE,
  getXOAuthConfig,
  verifyXSessionCookie,
} from "@/lib/x-auth";
import { getXBindingStore } from "@/lib/x-bindings";
import { executeAttestation } from "@/lib/attest-guard";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      address?: string;
      nonce?: number;
      // Note: any client-supplied xHandle is intentionally ignored.
    };

    const config = getXOAuthConfig();
    const pk = (process.env.ATTESTATION_SIGNER_PK || "").trim() as `0x${string}` | "";

    const result = await executeAttestation(
      {
        xOAuthConfigured: config !== null,
        sessionSecret: config?.sessionSecret ?? null,
        verifySession: verifyXSessionCookie,
        store: getXBindingStore(),
        attestationSignerPk: pk,
        statsNftAddress: STATS_NFT_ADDRESS,
        chainId: MINT_CHAIN.id,
        lookupXHandle,
        fetchInkOnchainStats,
      },
      {
        sessionCookie: req.cookies.get(UNITY_X_SESSION_COOKIE)?.value,
        address: body.address,
        nonce: body.nonce,
      }
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(result.body, {
      status: 200,
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Attestation failed" },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
