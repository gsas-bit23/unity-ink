import { NextRequest, NextResponse } from "next/server";
import { isAddress } from "viem";
import {
  BIND_COOKIE_TTL_SEC,
  UNITY_X_BIND_COOKIE,
  UNITY_X_SESSION_COOKIE,
  buildBindMessage,
  getCookieOptions,
  getXOAuthConfig,
  signXBindCookie,
  verifyXSessionCookie,
} from "@/lib/x-auth";

export async function GET(req: NextRequest) {
  const config = getXOAuthConfig();
  if (!config) {
    return NextResponse.json(
      { error: "X verification is not configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawSession = req.cookies.get(UNITY_X_SESSION_COOKIE)?.value;
  const session = verifyXSessionCookie(rawSession, config.sessionSecret);
  if (!session) {
    return NextResponse.json(
      { error: "Connect X first" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawAddress = (req.nextUrl.searchParams.get("address") || "").trim();
  if (!isAddress(rawAddress)) {
    return NextResponse.json(
      { error: "Invalid wallet address" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const address = rawAddress.toLowerCase();
  const issuedAt = new Date().toISOString();
  const message = buildBindMessage({
    username: session.username,
    xUserId: session.xUserId,
    address,
    issuedAt,
  });

  const nowSec = Math.floor(Date.now() / 1000);
  const bindToken = signXBindCookie(
    {
      xUserId: session.xUserId,
      username: session.username,
      address,
      issuedAt,
      iat: nowSec,
      exp: nowSec + BIND_COOKIE_TTL_SEC,
    },
    config.sessionSecret
  );

  const res = NextResponse.json(
    { message, issuedAt },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(UNITY_X_BIND_COOKIE, bindToken, getCookieOptions(BIND_COOKIE_TTL_SEC));
  return res;
}
