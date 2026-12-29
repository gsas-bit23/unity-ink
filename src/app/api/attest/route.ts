import { NextResponse } from "next/server";
import { STATS_MINT_CLOSED_ERROR, STATS_MINT_CLOSED_STATUS } from "@/lib/attest-guard";

function closedResponse() {
  return NextResponse.json(
    { error: STATS_MINT_CLOSED_ERROR },
    {
      status: STATS_MINT_CLOSED_STATUS,
      headers: { "Cache-Control": "no-store" },
    }
  );
}

export async function POST() {
  return closedResponse();
}

export async function GET() {
  return closedResponse();
}
