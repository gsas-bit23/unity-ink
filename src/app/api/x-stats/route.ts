import { NextRequest, NextResponse } from "next/server";
import { lookupXHandle } from "@/lib/x-data";

export async function GET(req: NextRequest) {
  const handle = req.nextUrl.searchParams.get("handle") || "";
  if (!handle.trim()) {
    return NextResponse.json({ error: "Missing handle query parameter" }, { status: 400 });
  }
  const result = lookupXHandle(handle);
  return NextResponse.json(result);
}
