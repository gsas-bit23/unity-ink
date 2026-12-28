import { NextRequest, NextResponse } from "next/server";
import { isAddress } from "viem";
import {
  UNITY_X_BIND_COOKIE,
  UNITY_X_SESSION_COOKIE,
  buildBindMessage,
  getCookieOptions,
  getXOAuthConfig,
  isIssuedAtFresh,
  verifyWalletBindSignature,
  verifyXBindCookie,
  verifyXSessionCookie,
} from "@/lib/x-auth";
import { getXBindingStore } from "@/lib/x-bindings";

export async function POST(req: NextRequest) {
  const config = getXOAuthConfig();
  if (!config) {
    return NextResponse.json(
      { error: "X verification is not configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const store = getXBindingStore();
  if (!store) {
    return NextResponse.json(
      { error: "Wallet binding storage is not configured" },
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

  let body: { address?: string; signature?: string };
  try {
    body = (await req.json()) as { address?: string; signature?: string };
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawAddress = (body.address || "").trim();
  const signature = (body.signature || "").trim();
  if (!isAddress(rawAddress)) {
    return NextResponse.json(
      { error: "Invalid wallet address" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }
  if (!/^0x[0-9a-fA-F]+$/.test(signature)) {
    return NextResponse.json(
      { error: "Invalid wallet signature" },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const address = rawAddress.toLowerCase();
  const rawBindCookie = req.cookies.get(UNITY_X_BIND_COOKIE)?.value;
  const bindCookie = verifyXBindCookie(rawBindCookie, config.sessionSecret);
  if (!bindCookie) {
    return NextResponse.json(
      { error: "Link challenge missing or expired. Please click Link wallet again." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (
    bindCookie.xUserId !== session.xUserId ||
    bindCookie.username !== session.username ||
    bindCookie.address.toLowerCase() !== address
  ) {
    return NextResponse.json(
      { error: "Link challenge does not match this X account or wallet. Please try again." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (!isIssuedAtFresh(bindCookie.issuedAt)) {
    return NextResponse.json(
      { error: "Link challenge expired. Please try again." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const expectedMessage = buildBindMessage({
    username: session.username,
    xUserId: session.xUserId,
    address,
    issuedAt: bindCookie.issuedAt,
  });

  const sigValid = await verifyWalletBindSignature({
    address,
    message: expectedMessage,
    signature,
  });
  if (!sigValid) {
    return NextResponse.json(
      { error: "Wallet signature verification failed" },
      { status: 401, headers: { "Cache-Control": "no-store" } }
    );
  }

  let bindResult;
  try {
    bindResult = await store.bind(session.xUserId, address, session.username);
  } catch {
    return NextResponse.json(
      { error: "Wallet binding storage is temporarily unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (bindResult === "x_taken") {
    return NextResponse.json(
      { error: "This X account is already linked to a different wallet." },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (bindResult === "wallet_taken") {
    return NextResponse.json(
      { error: "This wallet is already linked to a different X account." },
      { status: 409, headers: { "Cache-Control": "no-store" } }
    );
  }

  const res = NextResponse.json(
    {
      ok: true,
      bound: true,
      username: session.username,
      wallet: address,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
  res.cookies.set(UNITY_X_BIND_COOKIE, "", getCookieOptions(0));
  return res;
}
