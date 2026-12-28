export type BindResult = "ok" | "x_taken" | "wallet_taken";

export interface XBindingRecord {
  xUserId: string;
  wallet: string;
  xUsername: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface XBindingStore {
  bind(xUserId: string, wallet: string, xUsername: string): Promise<BindResult>;
  getByXUserId(xUserId: string): Promise<XBindingRecord | null>;
}

/**
 * In-memory implementation of XBindingStore for unit tests.
 * Enforces the exact same atomic 1:1 invariants as public.unity_bind_x.
 */
export class InMemoryXBindingStore implements XBindingStore {
  private readonly byXUserId = new Map<string, XBindingRecord>();
  private readonly byWallet = new Map<string, string>(); // wallet -> xUserId

  async bind(xUserId: string, wallet: string, xUsername: string): Promise<BindResult> {
    const normalizedWallet = wallet.trim().toLowerCase();
    const existingByX = this.byXUserId.get(xUserId);
    if (existingByX) {
      if (existingByX.wallet !== normalizedWallet) {
        return "x_taken";
      }
      const updated: XBindingRecord = {
        ...existingByX,
        xUsername,
        updatedAt: new Date().toISOString(),
      };
      this.byXUserId.set(xUserId, updated);
      return "ok";
    }

    const existingXForWallet = this.byWallet.get(normalizedWallet);
    if (existingXForWallet && existingXForWallet !== xUserId) {
      return "wallet_taken";
    }

    const now = new Date().toISOString();
    const record: XBindingRecord = {
      xUserId,
      wallet: normalizedWallet,
      xUsername,
      createdAt: now,
      updatedAt: now,
    };
    this.byXUserId.set(xUserId, record);
    this.byWallet.set(normalizedWallet, xUserId);
    return "ok";
  }

  async getByXUserId(xUserId: string): Promise<XBindingRecord | null> {
    const rec = this.byXUserId.get(xUserId);
    return rec ? { ...rec } : null;
  }
}

interface SupabaseRow {
  x_user_id: string;
  wallet: string;
  x_username: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Supabase Postgres REST API implementation of XBindingStore.
 * Uses service_role credentials and fails closed on any network/HTTP error.
 */
export class SupabaseXBindingStore implements XBindingStore {
  private readonly baseUrl: string;
  private readonly serviceRoleKey: string;
  private readonly fetchImpl: typeof fetch;

  constructor(params: {
    supabaseUrl: string;
    serviceRoleKey: string;
    fetchImpl?: typeof fetch;
  }) {
    this.baseUrl = params.supabaseUrl.replace(/\/+$/, "");
    this.serviceRoleKey = params.serviceRoleKey;
    this.fetchImpl = params.fetchImpl ?? fetch;
  }

  private headers(extra?: Record<string, string>): Record<string, string> {
    return {
      apikey: this.serviceRoleKey,
      Authorization: `Bearer ${this.serviceRoleKey}`,
      Accept: "application/json",
      ...extra,
    };
  }

  async bind(xUserId: string, wallet: string, xUsername: string): Promise<BindResult> {
    const res = await this.fetchImpl(`${this.baseUrl}/rest/v1/rpc/unity_bind_x`, {
      method: "POST",
      headers: this.headers({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        p_x_user_id: xUserId,
        p_wallet: wallet.trim().toLowerCase(),
        p_x_username: xUsername,
      }),
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) {
      throw new Error(`Binding store RPC failed (${res.status})`);
    }

    const result = (await res.json()) as unknown;
    if (result === "ok" || result === "x_taken" || result === "wallet_taken") {
      return result;
    }
    throw new Error("Unexpected response from binding store RPC");
  }

  async getByXUserId(xUserId: string): Promise<XBindingRecord | null> {
    const url = `${this.baseUrl}/rest/v1/unity_x_bindings?x_user_id=eq.${encodeURIComponent(
      xUserId
    )}&select=x_user_id,wallet,x_username,created_at,updated_at&limit=1`;

    const res = await this.fetchImpl(url, {
      method: "GET",
      headers: this.headers(),
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) {
      throw new Error(`Binding store lookup failed (${res.status})`);
    }

    const rows = (await res.json()) as unknown;
    if (!Array.isArray(rows)) {
      throw new Error("Unexpected response from binding store lookup");
    }
    if (rows.length === 0) return null;

    const row = rows[0] as SupabaseRow;
    return {
      xUserId: row.x_user_id,
      wallet: row.wallet.toLowerCase(),
      xUsername: row.x_username,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export function getXBindingStore(
  env: Record<string, string | undefined> = process.env
): XBindingStore | null {
  const supabaseUrl = (env.SUPABASE_URL || "").trim();
  const serviceRoleKey = (env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }
  return new SupabaseXBindingStore({ supabaseUrl, serviceRoleKey });
}
