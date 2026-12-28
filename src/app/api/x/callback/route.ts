import { NextRequest, NextResponse } from "next/server";
import {
  SESSION_COOKIE_TTL_SEC,
  UNITY_X_OAUTH_COOKIE,
  UNITY_X_SESSION_COOKIE,
  X_TOKEN_ENDPOINT,
  X_USERS_ME_ENDPOINT,
  appendQueryParam,
  constantTimeEqualStrings,
  getCookieOptions,
  getXOAuthConfig,
  resolveRequestOrigin,
  resolveXRedirectUri,
  sanitizeReturnPath,
  signXSessionCookie,
  verifyXOAuthCookie,
} from "@/lib/x-auth";

function errorRedirect(origin: string, returnTo: string) {
  const target = `${origin}${appendQueryParam(returnTo, "x", "error")}`;
  const res = NextResponse.redirect(target, { status: 302 });
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(UNITY_X_OAUTH_COOKIE, "", getCookieOptions(0));
  return res;
}

export async function GET(req: NextRequest) {
  const origin = resolveRequestOrigin(req.headers, req.url);
  const config = getXOAuthConfig();
  if (!config) {
    return errorRedirect(origin, "/stats");
  }

  const rawOAuthCookie = req.cookies.get(UNITY_X_OAUTH_COOKIE)?.value;
  const oauthState = verifyXOAuthCookie(rawOAuthCookie, config.sessionSecret);
  if (!oauthState) {
    return errorRedirect(origin, "/stats");
  }

  const returnTo = sanitizeReturnPath(oauthState.returnTo, "/stats");

  if (req.nextUrl.searchParams.get("error")) {
    return errorRedirect(origin, returnTo);
  }

  const code = req.nextUrl.searchParams.get("code") || "";
  const state = req.nextUrl.searchParams.get("state") || "";
  if (!code || !state || !constantTimeEqualStrings(state, oauthState.state)) {
    return errorRedirect(origin, returnTo);
  }

  const redirectUri = resolveXRedirectUri(req.headers, req.url);
  const basicAuth = Buffer.from(`${config.clientId}:${config.clientSecret}`, "utf8").toString(
    "base64"
  );

  try {
    const tokenRes = await fetch(X_TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: `Basic ${basicAuth}`,
        "Content-Type": "application/x-www-form-urlencoded",
        Accept: "application/json",
      },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        code,
        redirect_uri: redirectUri,
        code_verifier: oauthState.codeVerifier,
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!tokenRes.ok) {
      return errorRedirect(origin, returnTo);
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: unknown };
    const accessToken =
      typeof tokenJson.access_token === "string" ? tokenJson.access_token.trim() : "";
    if (!accessToken) {
      return errorRedirect(origin, returnTo);
    }

    // Call ONLY GET /2/users/me to read data.id and data.username, then discard accessToken.
    const meRes = await fetch(X_USERS_ME_ENDPOINT, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(10000),
    });

    if (!meRes.ok) {
      return errorRedirect(origin, returnTo);
    }

    const meJson = (await meRes.json()) as {
      data?: { id?: unknown; username?: unknown };
    };
    const xUserId = typeof meJson.data?.id === "string" ? meJson.data.id.trim() : "";
    const username =
      typeof meJson.data?.username === "string" ? meJson.data.username.trim() : "";

    if (!xUserId || !username) {
      return errorRedirect(origin, returnTo);
    }

    const nowSec = Math.floor(Date.now() / 1000);
    const sessionToken = signXSessionCookie(
      {
        xUserId,
        username,
        iat: nowSec,
        exp: nowSec + SESSION_COOKIE_TTL_SEC,
      },
      config.sessionSecret
    );

    const target = `${origin}${appendQueryParam(returnTo, "x", "connected")}`;
    const res = NextResponse.redirect(target, { status: 302 });
    res.headers.set("Cache-Control", "no-store");
    res.cookies.set(UNITY_X_OAUTH_COOKIE, "", getCookieOptions(0));
    res.cookies.set(
      UNITY_X_SESSION_COOKIE,
      sessionToken,
      getCookieOptions(SESSION_COOKIE_TTL_SEC)
    );
    return res;
  } catch {
    return errorRedirect(origin, returnTo);
  }
}
