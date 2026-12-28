import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { encodeAbiParameters, keccak256, parseAbiParameters, verifyMessage } from "viem";
import { privateKeyToAccount } from "viem/accounts";
import {
  buildBindMessage,
  buildXAuthorizeUrl,
  computeCodeChallenge,
  generateCodeVerifier,
  isIssuedAtFresh,
  resolveXRedirectUri,
  sanitizeReturnPath,
  signXBindCookie,
  signXSessionCookie,
  verifyWalletBindSignature,
  verifyXSessionCookie,
} from "../src/lib/x-auth.ts";
import {
  InMemoryXBindingStore,
  SupabaseXBindingStore,
  getXBindingStore,
  type XBindingStore,
} from "../src/lib/x-bindings.ts";
import { executeAttestation } from "../src/lib/attest-guard.ts";
import type { XLookupResult } from "../src/lib/x-data.ts";
import type { OnchainStatsResult } from "../src/lib/onchain.ts";

const TEST_SECRET = "test-session-secret-32-bytes-minimum-value";
const OTHER_SECRET = "different-session-secret-32-bytes-minimum";

// Deterministic Foundry/Anvil test private keys (never used on mainnet)
const WALLET_A_PK =
  "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80" as const;
const WALLET_B_PK =
  "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d" as const;
const SIGNER_PK =
  "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a" as const;

const WALLET_A = privateKeyToAccount(WALLET_A_PK);
const WALLET_B = privateKeyToAccount(WALLET_B_PK);
const ATTEST_SIGNER = privateKeyToAccount(SIGNER_PK);
const MOCK_STATS_CONTRACT = "0xF30b9411DCaC20940B79fd0295169F36FF81F137" as const;

function makeMockOnchain(address: string): OnchainStatsResult {
  return {
    address: address.toLowerCase(),
    chainId: 57073,
    chainName: "Ink Mainnet",
    isContract: false,
    ethBalance: "0.2500",
    ethBalanceWei: "250000000000000000",
    txCount: 42,
    txs30d: 10,
    txs90d: 25,
    tokenTransfers: 12,
    gasUsed: "500000",
    tokensCount: 2,
    coreTokens: [],
    firstSeenAt: "2025-01-01",
    activeDays: 120,
    latestBlock: 1000000,
    onchainScore: 220,
    onchainTier: "Builder",
    rankBracket: "Top 15%",
    estimatedPercentile: 85,
    dataSources: ["test"],
    scoreBreakdown: {
      txPoints: 100,
      balancePoints: 40,
      agePoints: 50,
      momentumPoints: 30,
    },
  };
}

function makeMockXLookup(handle: string): XLookupResult {
  return {
    found: true,
    query: handle,
    handle,
    source: "test",
    updatedAt: "2026-01-01",
    global: {
      rank: 15,
      total: 20373,
      percentile: 99.93,
      handle,
      inkScore: 12345,
      impressions: 500000,
      likes: 4000,
      posts: 80,
      projectsCovered: 4,
      projectPostCounts: {},
      firstPost: "2025-02-01",
    },
    inkOnly: {
      rank: 9,
      total: 10815,
      percentile: 99.92,
      handle,
      inkScore: 12345,
      impressions: 500000,
      likes: 4000,
      posts: 80,
      projectsCovered: 4,
      projectPostCounts: {},
      firstPost: "2025-02-01",
    },
    xNormalizedScore: 410,
  };
}

describe("Signed X cookies (HMAC-SHA256)", () => {
  it("accepts a valid signed session cookie", () => {
    const now = 1_700_000_000;
    const token = signXSessionCookie(
      { xUserId: "12345", username: "Ryven2o", iat: now, exp: now + 1800 },
      TEST_SECRET
    );
    const verified = verifyXSessionCookie(token, TEST_SECRET, now + 60);
    assert.deepEqual(verified, {
      xUserId: "12345",
      username: "Ryven2o",
      iat: now,
      exp: now + 1800,
    });
  });

  it("rejects tampered payload", () => {
    const now = 1_700_000_000;
    const token = signXSessionCookie(
      { xUserId: "12345", username: "Ryven2o", iat: now, exp: now + 1800 },
      TEST_SECRET
    );
    const [, sig] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ xUserId: "12345", username: "VitalikButerin", iat: now, exp: now + 1800 }),
      "utf8"
    ).toString("base64url");
    assert.equal(verifyXSessionCookie(`${forgedPayload}.${sig}`, TEST_SECRET, now + 10), null);
  });

  it("rejects tampered signature", () => {
    const now = 1_700_000_000;
    const token = signXSessionCookie(
      { xUserId: "12345", username: "Ryven2o", iat: now, exp: now + 1800 },
      TEST_SECRET
    );
    const [payload, sig] = token.split(".");
    const flipped = (sig[0] === "A" ? "B" : "A") + sig.slice(1);
    assert.equal(verifyXSessionCookie(`${payload}.${flipped}`, TEST_SECRET, now + 10), null);
  });

  it("rejects expired cookies", () => {
    const now = 1_700_000_000;
    const token = signXSessionCookie(
      { xUserId: "12345", username: "Ryven2o", iat: now, exp: now + 1800 },
      TEST_SECRET
    );
    assert.equal(verifyXSessionCookie(token, TEST_SECRET, now + 1800), null);
    assert.equal(verifyXSessionCookie(token, TEST_SECRET, now + 1801), null);
  });

  it("rejects wrong secret", () => {
    const now = 1_700_000_000;
    const token = signXSessionCookie(
      { xUserId: "12345", username: "Ryven2o", iat: now, exp: now + 1800 },
      TEST_SECRET
    );
    assert.equal(verifyXSessionCookie(token, OTHER_SECRET, now + 10), null);
  });

  it("rejects cross-purpose cookie replay (bind cookie used as session cookie)", () => {
    const now = 1_700_000_000;
    const bindToken = signXBindCookie(
      {
        xUserId: "12345",
        username: "Ryven2o",
        address: WALLET_A.address.toLowerCase(),
        issuedAt: new Date(now * 1000).toISOString(),
        iat: now,
        exp: now + 600,
      },
      TEST_SECRET
    );
    assert.equal(verifyXSessionCookie(bindToken, TEST_SECRET, now + 10), null);
  });
});

describe("PKCE & OAuth URL helpers", () => {
  it("computes the exact RFC 7636 S256 code challenge", () => {
    // RFC 7636 Appendix B test vector
    const verifier = "dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk";
    const expected = "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM";
    assert.equal(computeCodeChallenge(verifier), expected);
  });

  it("generates RFC-compliant code verifiers and authorize URLs", () => {
    const verifier = generateCodeVerifier();
    assert.ok(verifier.length >= 43 && verifier.length <= 128);
    assert.match(verifier, /^[A-Za-z0-9_-]+$/);

    const challenge = computeCodeChallenge(verifier);
    const authorizeUrl = new URL(
      buildXAuthorizeUrl({
        clientId: "cid_123",
        redirectUri: "https://unity.ink/api/x/callback",
        state: "state_abc",
        codeChallenge: challenge,
      })
    );
    assert.equal(authorizeUrl.origin + authorizeUrl.pathname, "https://x.com/i/oauth2/authorize");
    assert.equal(authorizeUrl.searchParams.get("response_type"), "code");
    assert.equal(authorizeUrl.searchParams.get("client_id"), "cid_123");
    assert.equal(authorizeUrl.searchParams.get("redirect_uri"), "https://unity.ink/api/x/callback");
    assert.equal(authorizeUrl.searchParams.get("scope"), "users.read tweet.read");
    assert.equal(authorizeUrl.searchParams.get("state"), "state_abc");
    assert.equal(authorizeUrl.searchParams.get("code_challenge"), challenge);
    assert.equal(authorizeUrl.searchParams.get("code_challenge_method"), "S256");
  });

  it("validates same-site relative return paths and rejects open redirects", () => {
    assert.equal(sanitizeReturnPath("/stats"), "/stats");
    assert.equal(sanitizeReturnPath("/stats?handle=Ryven2o"), "/stats?handle=Ryven2o");
    assert.equal(sanitizeReturnPath("https://evil.com/phish"), "/stats");
    assert.equal(sanitizeReturnPath("//evil.com/phish"), "/stats");
    assert.equal(sanitizeReturnPath("/\\evil.com"), "/stats");
    assert.equal(sanitizeReturnPath("javascript:alert(1)"), "/stats");
  });

  it("derives redirect_uri from env or forwarded headers", () => {
    const headers = new Headers({
      "x-forwarded-proto": "https",
      "x-forwarded-host": "unity.example.com",
    });
    assert.equal(
      resolveXRedirectUri(headers, "http://localhost:3000/api/x/login", {}),
      "https://unity.example.com/api/x/callback"
    );
    assert.equal(
      resolveXRedirectUri(headers, "http://localhost:3000/api/x/login", {
        X_REDIRECT_URI: "https://override.example.com/api/x/callback",
      }),
      "https://override.example.com/api/x/callback"
    );
  });
});

describe("1:1 X-to-wallet binding store", () => {
  it("allows first bind, allows same pair idempotently (updating username), and rejects conflicts", async () => {
    const store = new InMemoryXBindingStore();

    assert.equal(await store.bind("x_1", WALLET_A.address, "alice"), "ok");
    // Same pair idempotent, case-insensitive wallet, username updated
    assert.equal(await store.bind("x_1", WALLET_A.address.toUpperCase(), "alice_new"), "ok");
    const rec = await store.getByXUserId("x_1");
    assert.equal(rec?.xUsername, "alice_new");
    assert.equal(rec?.wallet, WALLET_A.address.toLowerCase());

    // Second wallet for same X rejected
    assert.equal(await store.bind("x_1", WALLET_B.address, "alice_new"), "x_taken");

    // Same wallet for different X rejected
    assert.equal(await store.bind("x_2", WALLET_A.address, "bob"), "wallet_taken");

    // Different X with different wallet succeeds
    assert.equal(await store.bind("x_2", WALLET_B.address, "bob"), "ok");
  });

  it("handles concurrent binds for the same X account with exactly one success", async () => {
    const store = new InMemoryXBindingStore();
    const [r1, r2] = await Promise.all([
      store.bind("x_race", WALLET_A.address, "racer"),
      store.bind("x_race", WALLET_B.address, "racer"),
    ]);
    const results = [r1, r2].sort();
    assert.deepEqual(results, ["ok", "x_taken"]);
    const saved = await store.getByXUserId("x_race");
    assert.ok(
      saved?.wallet === WALLET_A.address.toLowerCase() ||
        saved?.wallet === WALLET_B.address.toLowerCase()
    );
  });

  it("calls scoped Supabase RPCs with the anon key and shared secret, and fails closed", async () => {
    const calls: Array<{ url: string; method: string; body?: string; headers?: Record<string, string> }> = [];
    const mockFetch: typeof fetch = async (input, init) => {
      const url = typeof input === "string" ? input : input.toString();
      const headers = (init?.headers || {}) as Record<string, string>;
      calls.push({ url, method: init?.method || "GET", body: init?.body as string | undefined, headers });
      if (url.endsWith("/rpc/unity_bind_x_scoped")) {
        return new Response(JSON.stringify("ok"), { status: 200 });
      }
      const body = JSON.parse(String(init?.body || "{}")) as { p_x_user_id?: string };
      if (body.p_x_user_id === "fail") {
        return new Response("db down", { status: 500 });
      }
      if (body.p_x_user_id === "missing") {
        return new Response(JSON.stringify([]), { status: 200 });
      }
      if (body.p_x_user_id === "denied") {
        return new Response(JSON.stringify({ message: "unauthorized" }), { status: 401 });
      }
      return new Response(
        JSON.stringify([
          {
            x_user_id: "x_9",
            wallet: WALLET_A.address.toLowerCase(),
            x_username: "alice",
          },
        ]),
        { status: 200 }
      );
    };

    const store = new SupabaseXBindingStore({
      supabaseUrl: "https://example.supabase.co/",
      anonKey: "anon_test",
      dbSecret: "db_secret_test",
      fetchImpl: mockFetch,
    });

    assert.equal(await store.bind("x_9", WALLET_A.address, "alice"), "ok");
    const rec = await store.getByXUserId("x_9");
    assert.equal(rec?.wallet, WALLET_A.address.toLowerCase());
    assert.equal(calls[0]?.url, "https://example.supabase.co/rest/v1/rpc/unity_bind_x_scoped");
    assert.equal(calls[0]?.method, "POST");
    assert.equal(calls[1]?.url, "https://example.supabase.co/rest/v1/rpc/unity_get_x_binding");
    assert.equal(calls[1]?.method, "POST");
    assert.equal(calls[0]?.headers?.apikey, "anon_test");
    assert.deepEqual(JSON.parse(calls[0]?.body || "{}"), {
      p_secret: "db_secret_test",
      p_x_user_id: "x_9",
      p_wallet: WALLET_A.address.toLowerCase(),
      p_x_username: "alice",
    });
    assert.deepEqual(JSON.parse(calls[1]?.body || "{}"), {
      p_secret: "db_secret_test",
      p_x_user_id: "x_9",
    });
    assert.equal(await store.getByXUserId("missing"), null);

    await assert.rejects(() => store.getByXUserId("fail"), /lookup failed \(500\)/);
    await assert.rejects(() => store.getByXUserId("denied"), /lookup failed \(401\)/);
  });

  it("requires SUPABASE_URL, SUPABASE_ANON_KEY and UNITY_DB_SECRET", () => {
    assert.equal(getXBindingStore({ SUPABASE_URL: "https://example.supabase.co" }), null);
    assert.equal(
      getXBindingStore({
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_ANON_KEY: "anon",
      }),
      null
    );
    assert.ok(
      getXBindingStore({
        SUPABASE_URL: "https://example.supabase.co",
        SUPABASE_ANON_KEY: "anon",
        UNITY_DB_SECRET: "secret",
      })
    );
  });
});

describe("Bind message format and wallet signature verification", () => {
  it("builds the exact human-readable bind message and validates issuedAt freshness", () => {
    const issuedAt = "2026-12-28T12:00:00.000Z";
    const msg = buildBindMessage({
      username: "Ryven2o",
      xUserId: "998877",
      address: WALLET_A.address,
      issuedAt,
    });
    assert.equal(
      msg,
      `Unity: link X account @Ryven2o (X id 998877) to wallet ${WALLET_A.address.toLowerCase()}. This signature is free and sends no transaction. Issued at: ${issuedAt}.`
    );

    const baseMs = Date.parse(issuedAt);
    assert.equal(isIssuedAtFresh(issuedAt, baseMs + 5 * 60 * 1000), true);
    assert.equal(isIssuedAtFresh(issuedAt, baseMs + 10 * 60 * 1000 + 1), false);
    assert.equal(isIssuedAtFresh("not-a-date", baseMs), false);
  });

  it("verifies valid EOA signatures, rejects invalid ones, and supports ERC-1271 fallback", async () => {
    const msg = buildBindMessage({
      username: "Ryven2o",
      xUserId: "998877",
      address: WALLET_A.address,
      issuedAt: new Date().toISOString(),
    });
    const sigA = await WALLET_A.signMessage({ message: msg });

    // Valid EOA signature
    assert.equal(
      await verifyWalletBindSignature({
        address: WALLET_A.address,
        message: msg,
        signature: sigA,
        erc1271Verifier: async () => false,
      }),
      true
    );

    // Wrong wallet address (and ERC-1271 rejects)
    assert.equal(
      await verifyWalletBindSignature({
        address: WALLET_B.address,
        message: msg,
        signature: sigA,
        erc1271Verifier: async () => false,
      }),
      false
    );

    // Wrong message
    assert.equal(
      await verifyWalletBindSignature({
        address: WALLET_A.address,
        message: msg + " tampered",
        signature: sigA,
        erc1271Verifier: async () => false,
      }),
      false
    );

    // Smart-contract wallet ERC-1271 fallback succeeds when EOA recovery does not match
    let erc1271Called = false;
    assert.equal(
      await verifyWalletBindSignature({
        address: WALLET_B.address,
        message: msg,
        signature: sigA,
        erc1271Verifier: async () => {
          erc1271Called = true;
          return true;
        },
      }),
      true
    );
    assert.equal(erc1271Called, true);
  });
});

describe("Attestation guard (/api/attest logic)", () => {
  function baseDeps(store: XBindingStore | null, overrides?: Partial<Parameters<typeof executeAttestation>[0]>) {
    return {
      xOAuthConfigured: true,
      sessionSecret: TEST_SECRET,
      verifySession: verifyXSessionCookie,
      store,
      attestationSignerPk: SIGNER_PK,
      statsNftAddress: MOCK_STATS_CONTRACT,
      chainId: 57073,
      lookupXHandle: makeMockXLookup,
      fetchInkOnchainStats: async (addr: string) => makeMockOnchain(addr),
      ...overrides,
    };
  }

  it("rejects requests without a valid X session cookie (401)", async () => {
    const store = new InMemoryXBindingStore();
    const res = await executeAttestation(baseDeps(store), {
      sessionCookie: undefined,
      address: WALLET_A.address,
      nonce: 0,
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 401);
      assert.match(res.error, /Connect X first/i);
    }
  });

  it("rejects unbound X accounts (403)", async () => {
    const store = new InMemoryXBindingStore();
    const now = Math.floor(Date.now() / 1000);
    const cookie = signXSessionCookie(
      { xUserId: "u_1", username: "VerifiedUser", iat: now, exp: now + 1800 },
      TEST_SECRET
    );
    const res = await executeAttestation(baseDeps(store), {
      sessionCookie: cookie,
      address: WALLET_A.address,
      nonce: 0,
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 403);
    }
  });

  it("rejects when X account is bound to a different wallet (403)", async () => {
    const store = new InMemoryXBindingStore();
    await store.bind("u_1", WALLET_B.address, "VerifiedUser");
    const now = Math.floor(Date.now() / 1000);
    const cookie = signXSessionCookie(
      { xUserId: "u_1", username: "VerifiedUser", iat: now, exp: now + 1800 },
      TEST_SECRET
    );
    const res = await executeAttestation(baseDeps(store), {
      sessionCookie: cookie,
      address: WALLET_A.address,
      nonce: 0,
    });
    assert.equal(res.ok, false);
    if (!res.ok) {
      assert.equal(res.status, 403);
    }
  });

  it("fails closed (503) when signing key, contract, X OAuth, or binding store is missing or errors", async () => {
    const store = new InMemoryXBindingStore();
    await store.bind("u_1", WALLET_A.address, "VerifiedUser");
    const now = Math.floor(Date.now() / 1000);
    const cookie = signXSessionCookie(
      { xUserId: "u_1", username: "VerifiedUser", iat: now, exp: now + 1800 },
      TEST_SECRET
    );

    const noSigner = await executeAttestation(baseDeps(store, { attestationSignerPk: "" }), {
      sessionCookie: cookie,
      address: WALLET_A.address,
      nonce: 0,
    });
    assert.equal(noSigner.ok, false);
    if (!noSigner.ok) assert.equal(noSigner.status, 503);

    const noStore = await executeAttestation(baseDeps(null), {
      sessionCookie: cookie,
      address: WALLET_A.address,
      nonce: 0,
    });
    assert.equal(noStore.ok, false);
    if (!noStore.ok) assert.equal(noStore.status, 503);

    const brokenStore: XBindingStore = {
      bind: async () => {
        throw new Error("boom");
      },
      getByXUserId: async () => {
        throw new Error("db unreachable");
      },
    };
    const storeErr = await executeAttestation(baseDeps(brokenStore), {
      sessionCookie: cookie,
      address: WALLET_A.address,
      nonce: 0,
    });
    assert.equal(storeErr.ok, false);
    if (!storeErr.ok) assert.equal(storeErr.status, 503);
  });

  it("signs stats using ONLY the verified session username and produces a valid contract digest signature", async () => {
    const store = new InMemoryXBindingStore();
    await store.bind("u_1", WALLET_A.address, "RealOwnerHandle");
    const now = Math.floor(Date.now() / 1000);
    const cookie = signXSessionCookie(
      { xUserId: "u_1", username: "RealOwnerHandle", iat: now, exp: now + 1800 },
      TEST_SECRET
    );

    const lookedUpHandles: string[] = [];
    const res = await executeAttestation(
      baseDeps(store, {
        nowSec: now,
        lookupXHandle: (h: string) => {
          lookedUpHandles.push(h);
          return makeMockXLookup(h);
        },
      }),
      // Even if a caller somehow tried passing extra properties, only session.username is used
      {
        sessionCookie: cookie,
        address: WALLET_A.address,
        nonce: 3,
        ...({ xHandle: "StolenTopCreator" } as Record<string, unknown>),
      }
    );

    assert.equal(res.ok, true);
    if (res.ok) {
      assert.equal(res.body.mode, "attested");
      assert.deepEqual(lookedUpHandles, ["RealOwnerHandle"]);
      assert.equal(res.body.payload.xHandle, "RealOwnerHandle");
      assert.equal(res.body.deadline, now + 15 * 60);

      // Recompute exact UnityStatsNFT.sol digest and verify ECDSA signature matches ATTEST_SIGNER
      const expectedDigest = keccak256(
        encodeAbiParameters(
          parseAbiParameters(
            "uint256, address, address, string, uint32, uint32, uint64, uint64, uint32, uint32, uint256, uint256"
          ),
          [
            57073n,
            MOCK_STATS_CONTRACT,
            WALLET_A.address,
            res.body.payload.xHandle,
            res.body.payload.xGlobalRank,
            res.body.payload.xInkRank,
            BigInt(res.body.payload.xInkScore),
            BigInt(res.body.payload.onchainTxCount),
            res.body.payload.onchainScore,
            res.body.payload.unityPowerScore,
            3n,
            BigInt(res.body.deadline),
          ]
        )
      );
      const validSig = await verifyMessage({
        address: ATTEST_SIGNER.address,
        message: { raw: expectedDigest },
        signature: res.body.signature,
      });
      assert.equal(validSig, true);
    }
  });
});
