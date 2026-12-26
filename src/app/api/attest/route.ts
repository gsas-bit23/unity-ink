import { NextRequest, NextResponse } from "next/server";
import { encodeAbiParameters, isAddress, keccak256, parseAbiParameters } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import { lookupXHandle, sanitizeHandle } from "@/lib/x-data";
import { fetchInkOnchainStats } from "@/lib/onchain";
import { MAINNET_STATS_NFT_ADDRESS as STATS_NFT_ADDRESS, MINT_CHAIN } from "@/lib/contracts";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      address?: string;
      xHandle?: string;
      nonce?: number;
    };
    const address = (body.address || "").trim();
    const xHandle = sanitizeHandle(body.xHandle || "");
    const nonce = Number(body.nonce || 0);

    if (!isAddress(address)) {
      return NextResponse.json({ error: "Invalid wallet address" }, { status: 400 });
    }
    if (!xHandle) {
      return NextResponse.json({ error: "Invalid X handle" }, { status: 400 });
    }

    const [xStats, onchainStats] = await Promise.all([
      Promise.resolve(lookupXHandle(xHandle)),
      fetchInkOnchainStats(address),
    ]);

    const unityPowerScore = Math.min(1000, xStats.xNormalizedScore + onchainStats.onchainScore);
    const payload = {
      xHandle: xStats.handle,
      xGlobalRank: xStats.global?.rank ?? 0,
      xInkRank: xStats.inkOnly?.rank ?? 0,
      xInkScore: Math.max(xStats.global?.inkScore ?? 0, xStats.inkOnly?.inkScore ?? 0),
      onchainTxCount: onchainStats.txCount,
      onchainScore: onchainStats.onchainScore,
      unityPowerScore,
    };

    const pk = process.env.ATTESTATION_SIGNER_PK as `0x${string}` | undefined;
    if (pk && STATS_NFT_ADDRESS) {
      const account = privateKeyToAccount(pk);
      const deadline = Math.floor(Date.now() / 1000) + 15 * 60;
      const digest = keccak256(
        encodeAbiParameters(
          parseAbiParameters(
            "uint256, address, address, string, uint32, uint32, uint64, uint64, uint32, uint32, uint256, uint256"
          ),
          [
            BigInt(MINT_CHAIN.id),
            STATS_NFT_ADDRESS,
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
      return NextResponse.json({ mode: "attested", deadline, signature, payload });
    }

    return NextResponse.json({ mode: "open", deadline: 0, signature: "0x", payload });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Attestation failed" },
      { status: 500 }
    );
  }
}
