import { NextResponse } from "next/server";
import {
  UNITY_X_BIND_COOKIE,
  UNITY_X_OAUTH_COOKIE,
  UNITY_X_SESSION_COOKIE,
  getCookieOptions,
} from "@/lib/x-auth";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  const cleared = getCookieOptions(0);
  res.cookies.set(UNITY_X_SESSION_COOKIE, "", cleared);
  res.cookies.set(UNITY_X_OAUTH_COOKIE, "", cleared);
  res.cookies.set(UNITY_X_BIND_COOKIE, "", cleared);
  return res;
}
