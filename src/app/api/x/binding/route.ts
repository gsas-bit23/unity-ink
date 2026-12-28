import { NextRequest, NextResponse } from "next/server";
import { isAddress } from "viem";
import {
  UNITY_X_SESSION_COOKIE,
  getXOAuthConfig,
  verifyXSessionCookie,
} from "@/lib/x-auth";
import { getXBindingStore } from "@/lib/x-bindings";

export async function GET(req: NextRequest) {
  const config = getXOAuthConfig();
  if (!config) {
    return NextResponse.json(
      { configured: false, connected: false, bound: false, boundToOtherWallet: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawSession = req.cookies.get(UNITY_X_SESSION_COOKIE)?.value;
  const session = verifyXSessionCookie(rawSession, config.sessionSecret);
  if (!session) {
    return NextResponse.json(
      { configured: true, connected: false, bound: false, boundToOtherWallet: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawAddress = (req.nextUrl.searchParams.get("address") || "").trim();
  if (!rawAddress || !isAddress(rawAddress)) {
    return NextResponse.json(
      {
        configured: true,
        connected: true,
        username: session.username,
        bound: false,
        boundToOtherWallet: false,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const store = getXBindingStore();
  if (!store) {
    return NextResponse.json(
      {
        error: "Wallet binding storage is not configured",
        configured: true,
        connected: true,
        username: session.username,
        bound: false,
        boundToOtherWallet: false,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const existing = await store.getByXUserId(session.xUserId);
    if (!existing) {
      return NextResponse.json(
        {
          configured: true,
          connected: true,
          username: session.username,
          bound: false,
          boundToOtherWallet: false,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }

    const matches = existing.wallet.toLowerCase() === rawAddress.toLowerCase();
    return NextResponse.json(
      {
        configured: true,
        connected: true,
        username: session.username,
        bound: matches,
        boundToOtherWallet: !matches,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      {
        error: "Wallet binding storage is temporarily unavailable",
        configured: true,
        connected: true,
        username: session.username,
        bound: false,
        boundToOtherWallet: false,
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
