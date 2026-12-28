import crypto from "node:crypto";
import { createPublicClient, http, isAddress, verifyMessage } from "viem";

export const UNITY_X_OAUTH_COOKIE = "unity_x_oauth";
export const UNITY_X_SESSION_COOKIE = "unity_x_session";
export const UNITY_X_BIND_COOKIE = "unity_x_bind";

export const OAUTH_COOKIE_TTL_SEC = 10 * 60; // 10 minutes
export const SESSION_COOKIE_TTL_SEC = 30 * 60; // 30 minutes
export const BIND_COOKIE_TTL_SEC = 10 * 60; // 10 minutes

export const X_AUTHORIZE_ENDPOINT = "https://x.com/i/oauth2/authorize";
export const X_TOKEN_ENDPOINT = "https://api.x.com/2/oauth2/token";
export const X_USERS_ME_ENDPOINT = "https://api.x.com/2/users/me";
export const X_OAUTH_SCOPE = "users.read tweet.read";

export interface XOAuthConfig {
  clientId: string;
  clientSecret: string;
  sessionSecret: string;
}

export interface XOAuthStatePayload {
  state: string;
  codeVerifier: string;
  returnTo: string;
  iat: number;
  exp: number;
}

export interface XSessionPayload {
  xUserId: string;
  username: string;
  iat: number;
  exp: number;
}

export interface XBindCookiePayload {
  xUserId: string;
  username: string;
  address: string;
  issuedAt: string;
  iat: number;
  exp: number;
}

export function getXOAuthConfig(
  env: Record<string, string | undefined> = process.env
): XOAuthConfig | null {
  const clientId = (env.X_CLIENT_ID || "").trim();
  const clientSecret = (env.X_CLIENT_SECRET || "").trim();
  const sessionSecret = (env.X_SESSION_SECRET || "").trim();
  if (!clientId || !clientSecret || !sessionSecret) {
    return null;
  }
  return { clientId, clientSecret, sessionSecret };
}

export function isXOAuthConfigured(
  env: Record<string, string | undefined> = process.env
): boolean {
  return getXOAuthConfig(env) !== null;
}

export function constantTimeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function signCookiePayload<T extends { iat: number; exp: number }>(
  payload: T,
  secret: string,
  purpose = "unity"
): string {
  if (!secret) {
    throw new Error("Cookie signing secret is required");
  }
  const encodedPayload = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(`${purpose}.${encodedPayload}`)
    .digest("base64url");
  return `${encodedPayload}.${sig}`;
}

export function verifyCookiePayload<T extends { iat: number; exp: number }>(
  token: string | undefined | null,
  secret: string,
  options?: { purpose?: string; nowSec?: number }
): T | null {
  if (!token || !secret || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const purpose = options?.purpose ?? "unity";
  const expectedBuf = crypto
    .createHmac("sha256", secret)
    .update(`${purpose}.${encodedPayload}`)
    .digest();

  let providedBuf: Buffer;
  try {
    providedBuf = Buffer.from(providedSig, "base64url");
  } catch {
    return null;
  }

  // Ensure canonical base64url encoding and exact length before timingSafeEqual
  if (providedBuf.length !== expectedBuf.length) return null;
  if (providedBuf.toString("base64url") !== providedSig) return null;
  if (!crypto.timingSafeEqual(providedBuf, expectedBuf)) return null;

  let parsed: unknown;
  try {
    parsed = JSON.parse(Buffer.from(encodedPayload, "base64url").toString("utf8"));
  } catch {
    return null;
  }

  if (!parsed || typeof parsed !== "object") return null;
  const rec = parsed as Record<string, unknown>;
  if (typeof rec.iat !== "number" || typeof rec.exp !== "number") return null;
  if (!Number.isFinite(rec.iat) || !Number.isFinite(rec.exp)) return null;

  const nowSec = options?.nowSec ?? Math.floor(Date.now() / 1000);
  if (nowSec >= rec.exp) return null;

  return parsed as T;
}

export function signXOAuthCookie(payload: XOAuthStatePayload, secret: string): string {
  return signCookiePayload(payload, secret, "x_oauth");
}

export function verifyXOAuthCookie(
  token: string | undefined | null,
  secret: string,
  nowSec?: number
): XOAuthStatePayload | null {
  const parsed = verifyCookiePayload<XOAuthStatePayload>(token, secret, {
    purpose: "x_oauth",
    nowSec,
  });
  if (
    !parsed ||
    typeof parsed.state !== "string" ||
    !parsed.state ||
    typeof parsed.codeVerifier !== "string" ||
    !parsed.codeVerifier ||
    typeof parsed.returnTo !== "string"
  ) {
    return null;
  }
  return parsed;
}

export function signXSessionCookie(payload: XSessionPayload, secret: string): string {
  return signCookiePayload(payload, secret, "x_session");
}

export function verifyXSessionCookie(
  token: string | undefined | null,
  secret: string,
  nowSec?: number
): XSessionPayload | null {
  const parsed = verifyCookiePayload<XSessionPayload>(token, secret, {
    purpose: "x_session",
    nowSec,
  });
  if (
    !parsed ||
    typeof parsed.xUserId !== "string" ||
    !parsed.xUserId ||
    typeof parsed.username !== "string" ||
    !parsed.username
  ) {
    return null;
  }
  return parsed;
}

export function signXBindCookie(payload: XBindCookiePayload, secret: string): string {
  return signCookiePayload(payload, secret, "x_bind");
}

export function verifyXBindCookie(
  token: string | undefined | null,
  secret: string,
  nowSec?: number
): XBindCookiePayload | null {
  const parsed = verifyCookiePayload<XBindCookiePayload>(token, secret, {
    purpose: "x_bind",
    nowSec,
  });
  if (
    !parsed ||
    typeof parsed.xUserId !== "string" ||
    !parsed.xUserId ||
    typeof parsed.username !== "string" ||
    !parsed.username ||
    typeof parsed.address !== "string" ||
    !isAddress(parsed.address) ||
    typeof parsed.issuedAt !== "string" ||
    !parsed.issuedAt
  ) {
    return null;
  }
  return parsed;
}

export function generateOAuthState(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function generateCodeVerifier(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function computeCodeChallenge(codeVerifier: string): string {
  return crypto.createHash("sha256").update(codeVerifier, "ascii").digest("base64url");
}

export function buildXAuthorizeUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
  codeChallenge: string;
}): string {
  const url = new URL(X_AUTHORIZE_ENDPOINT);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", params.clientId);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("scope", X_OAUTH_SCOPE);
  url.searchParams.set("state", params.state);
  url.searchParams.set("code_challenge", params.codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.toString();
}

export function sanitizeReturnPath(raw: string | null | undefined, fallback = "/stats"): string {
  if (!raw || typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/")) return fallback;
  if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
  if (trimmed.includes("\\") || /[\u0000-\u001f\u007f]/.test(trimmed)) return fallback;

  try {
    const parsed = new URL(trimmed, "https://unity.local");
    if (parsed.origin !== "https://unity.local") return fallback;
    if (!parsed.pathname.startsWith("/") || parsed.pathname.startsWith("//")) return fallback;
    return `${parsed.pathname}${parsed.search}`;
  } catch {
    return fallback;
  }
}

export function appendQueryParam(relativePath: string, key: string, value: string): string {
  const safe = sanitizeReturnPath(relativePath);
  const parsed = new URL(safe, "https://unity.local");
  parsed.searchParams.set(key, value);
  return `${parsed.pathname}${parsed.search}`;
}

export function resolveRequestOrigin(headers: Headers, requestUrl: string): string {
  const url = new URL(requestUrl);
  const forwardedProto = headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const host = forwardedHost || headers.get("host")?.trim() || url.host;
  const proto =
    forwardedProto === "http" || forwardedProto === "https"
      ? forwardedProto
      : url.protocol.replace(":", "") || "https";
  return `${proto}://${host}`;
}

export function resolveXRedirectUri(
  headers: Headers,
  requestUrl: string,
  env: Record<string, string | undefined> = process.env
): string {
  const configured = (env.X_REDIRECT_URI || "").trim();
  if (configured) return configured;
  return `${resolveRequestOrigin(headers, requestUrl)}/api/x/callback`;
}

export function buildBindMessage(params: {
  username: string;
  xUserId: string;
  address: string;
  issuedAt: string;
}): string {
  return `Unity: link X account @${params.username} (X id ${params.xUserId}) to wallet ${params.address.toLowerCase()}. This signature is free and sends no transaction. Issued at: ${params.issuedAt}.`;
}

export function isIssuedAtFresh(
  issuedAt: string,
  nowMs = Date.now(),
  maxAgeMs = BIND_COOKIE_TTL_SEC * 1000
): boolean {
  const ts = Date.parse(issuedAt);
  if (!Number.isFinite(ts)) return false;
  const ageMs = nowMs - ts;
  if (ageMs > maxAgeMs) return false;
  if (ageMs < -60_000) return false; // reject timestamps >1 min in the future
  return true;
}

export type Erc1271Verifier = (params: {
  address: `0x${string}`;
  message: string;
  signature: `0x${string}`;
}) => Promise<boolean>;

let cachedInkClient: ReturnType<typeof createPublicClient> | null = null;

function getInkPublicClient() {
  if (!cachedInkClient) {
    cachedInkClient = createPublicClient({
      transport: http(process.env.INK_RPC_URL || "https://rpc-gel.inkonchain.com"),
    });
  }
  return cachedInkClient;
}

export async function verifyWalletBindSignature(params: {
  address: string;
  message: string;
  signature: string;
  erc1271Verifier?: Erc1271Verifier;
}): Promise<boolean> {
  if (!isAddress(params.address)) return false;
  if (!/^0x[0-9a-fA-F]+$/.test(params.signature)) return false;

  const address = params.address as `0x${string}`;
  const signature = params.signature as `0x${string}`;

  // 1. EOA signature verification (local cryptographic recovery)
  try {
    const eoaOk = await verifyMessage({
      address,
      message: params.message,
      signature,
    });
    if (eoaOk) return true;
  } catch {
    // Fall through to ERC-1271 smart-contract wallet verification
  }

  // 2. Smart-contract wallet (ERC-1271) verification against Ink Mainnet RPC
  try {
    if (params.erc1271Verifier) {
      return await params.erc1271Verifier({
        address,
        message: params.message,
        signature,
      });
    }
    const client = getInkPublicClient();
    return await client.verifyMessage({
      address,
      message: params.message,
      signature,
    });
  } catch {
    return false;
  }
}

export function getCookieOptions(
  maxAgeSec: number,
  env: Record<string, string | undefined> = process.env
) {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
    maxAge: maxAgeSec,
  };
}
