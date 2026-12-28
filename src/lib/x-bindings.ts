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
 *
 * Uses narrowly scoped access: the public anon key plus a server-only shared
 * secret (UNITY_DB_SECRET). Both calls go through SECURITY DEFINER RPC wrappers
 * that refuse unless the SHA-256 hash of the secret matches the stored hash.
 * The binding table itself is not readable or writable by anon.
 * Fails closed on any network/HTTP error.
 */
export class SupabaseXBindingStore implements XBindingStore {
  private readonly baseUrl: string;
  private readonly anonKey: string;
  private readonly dbSecret: string;
  private readonly fetchImpl: typeof fetch;

  constructor(params: {
    supabaseUrl: string;
    anonKey: string;
    dbSecret: string;
    fetchImpl?: typeof fetch;
  }) {
    this.baseUrl = params.supabaseUrl.replace(/\/+$/, "");
    this.anonKey = params.anonKey;
    this.dbSecret = params.dbSecret;
    this.fetchImpl = params.fetchImpl ?? fetch;
  }

  private headers(): Record<string, string> {
    return {
      apikey: this.anonKey,
      Authorization: `Bearer ${this.anonKey}`,
      Accept: "application/json",
      "Content-Type": "application/json",
    };
  }

  private rpc(fn: string, args: Record<string, string>): Promise<Response> {
    return this.fetchImpl(`${this.baseUrl}/rest/v1/rpc/${fn}`, {
      method: "POST",
      headers: this.headers(),
      body: JSON.stringify({ p_secret: this.dbSecret, ...args }),
      signal: AbortSignal.timeout(7000),
    });
  }

  async bind(xUserId: string, wallet: string, xUsername: string): Promise<BindResult> {
    const res = await this.rpc("unity_bind_x_scoped", {
      p_x_user_id: xUserId,
      p_wallet: wallet.trim().toLowerCase(),
      p_x_username: xUsername,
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
    const res = await this.rpc("unity_get_x_binding", { p_x_user_id: xUserId });

    if (!res.ok) {
      throw new Error(`Binding store lookup failed (${res.status})`);
    }

    const rows = (await res.json()) as unknown;
    if (!Array.isArray(rows)) {
      throw new Error("Unexpected response from binding store lookup");
    }
    if (rows.length === 0) return null;

    const row = rows[0] as SupabaseRow;
    if (!row || typeof row.x_user_id !== "string" || typeof row.wallet !== "string") {
      throw new Error("Unexpected response from binding store lookup");
    }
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
  const anonKey = (env.SUPABASE_ANON_KEY || "").trim();
  const dbSecret = (env.UNITY_DB_SECRET || "").trim();
  if (!supabaseUrl || !anonKey || !dbSecret) {
    return null;
  }
  return new SupabaseXBindingStore({ supabaseUrl, anonKey, dbSecret });
}
