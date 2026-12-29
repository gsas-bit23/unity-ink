import { NextRequest, NextResponse } from "next/server";
import { createPublicClient, fallback, getAddress, http, isAddress } from "viem";
import { ink } from "viem/chains";
import { BALANCE_OF_ABI, PARTNER_COLLECTIONS } from "@/lib/partnerCollections";

export const dynamic = "force-dynamic";

const client = createPublicClient({
  chain: ink,
  transport: fallback(
    [
      http(process.env.INK_RPC_URL || "https://rpc-gel.inkonchain.com", { timeout: 12_000, retryCount: 2 }),
      http("https://rpc-qnd.inkonchain.com", { timeout: 12_000, retryCount: 2 }),
    ],
    { rank: false },
  ),
});

export async function GET(req: NextRequest) {
  const raw = (req.nextUrl.searchParams.get("address") || "").trim();
  if (!isAddress(raw)) {
    return NextResponse.json({ error: "Enter a valid 0x wallet address." }, { status: 400 });
  }
  const address = getAddress(raw);

  try {
    const results = await client.multicall({
      allowFailure: false,
      contracts: PARTNER_COLLECTIONS.map((c) => ({
        address: c.address,
        abi: BALANCE_OF_ABI,
        functionName: "balanceOf" as const,
        args: [address] as const,
      })),
    });

    const collections = PARTNER_COLLECTIONS.map((c, i) => ({
      key: c.key,
      name: c.name,
      address: c.address,
      balance: Number(results[i] as bigint),
    }));
    const held = collections.filter((c) => c.balance > 0);
    const blockNumber = await client.getBlockNumber();

    return NextResponse.json(
      {
        address,
        chainId: 57073,
        blockNumber: Number(blockNumber),
        collections,
        heldCollections: held.map((c) => c.name),
        eligible: held.length > 0,
        phase1Eligible: held.length > 0,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: "Could not read Ink Mainnet right now. Please try again in a moment." },
      { status: 502 },
    );
  }
}
