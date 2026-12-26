import { NextRequest, NextResponse } from "next/server";
import { isAddress } from "viem";
import { fetchInkOnchainStats } from "@/lib/onchain";

export async function GET(req: NextRequest) {
  const address = (req.nextUrl.searchParams.get("address") || "").trim();
  if (!address || !isAddress(address)) {
    return NextResponse.json({ error: "Please provide a valid 0x EVM wallet address" }, { status: 400 });
  }

  try {
    const stats = await fetchInkOnchainStats(address);
    return NextResponse.json(stats);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch Ink Mainnet stats" },
      { status: 502 }
    );
  }
}
