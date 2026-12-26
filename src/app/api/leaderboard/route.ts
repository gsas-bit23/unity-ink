import { NextRequest, NextResponse } from "next/server";
import { queryLeaderboard } from "@/lib/x-data";

export async function GET(req: NextRequest) {
  const tab = req.nextUrl.searchParams.get("tab") === "ink" ? "ink" : "all";
  const q = req.nextUrl.searchParams.get("q") || "";
  const page = Number(req.nextUrl.searchParams.get("page") || "1");
  const limit = Number(req.nextUrl.searchParams.get("limit") || "25");

  const result = queryLeaderboard({ tab, q, page, limit });
  return NextResponse.json(result);
}
