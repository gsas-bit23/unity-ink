import { NextRequest, NextResponse } from "next/server";
import {
  OAUTH_COOKIE_TTL_SEC,
  UNITY_X_OAUTH_COOKIE,
  buildXAuthorizeUrl,
  computeCodeChallenge,
  generateCodeVerifier,
  generateOAuthState,
  getCookieOptions,
  getXOAuthConfig,
  resolveXRedirectUri,
  sanitizeReturnPath,
  signXOAuthCookie,
} from "@/lib/x-auth";

export async function GET(req: NextRequest) {
  const config = getXOAuthConfig();
  if (!config) {
    return NextResponse.json(
      { error: "X OAuth is not configured" },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  const returnTo = sanitizeReturnPath(req.nextUrl.searchParams.get("return"), "/stats");
  const redirectUri = resolveXRedirectUri(req.headers, req.url);
  const state = generateOAuthState();
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = computeCodeChallenge(codeVerifier);

  const nowSec = Math.floor(Date.now() / 1000);
  const signedCookie = signXOAuthCookie(
    {
      state,
      codeVerifier,
      returnTo,
      iat: nowSec,
      exp: nowSec + OAUTH_COOKIE_TTL_SEC,
    },
    config.sessionSecret
  );

  const authorizeUrl = buildXAuthorizeUrl({
    clientId: config.clientId,
    redirectUri,
    state,
    codeChallenge,
  });

  const res = NextResponse.redirect(authorizeUrl, { status: 302 });
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(UNITY_X_OAUTH_COOKIE, signedCookie, getCookieOptions(OAUTH_COOKIE_TTL_SEC));
  return res;
}
