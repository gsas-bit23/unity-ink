import { NextRequest, NextResponse } from "next/server";
import {
  UNITY_X_SESSION_COOKIE,
  getXOAuthConfig,
  verifyXSessionCookie,
} from "@/lib/x-auth";

export async function GET(req: NextRequest) {
  const config = getXOAuthConfig();
  if (!config) {
    return NextResponse.json(
      { configured: false, connected: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const rawSession = req.cookies.get(UNITY_X_SESSION_COOKIE)?.value;
  const session = verifyXSessionCookie(rawSession, config.sessionSecret);
  if (!session) {
    return NextResponse.json(
      { configured: true, connected: false },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    {
      configured: true,
      connected: true,
      username: session.username,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
