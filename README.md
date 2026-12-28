# Unity — Inkchain Community Stats & 1,111 NFT Collection

Unity is an Ink Mainnet (Chain ID `57073`) community hub and gated 1,111-supply NFT collection proving the strength of the Ink community onchain.

## Structure
- `contracts/` — Foundry project (`UnityStatsNFT.sol`, `UnityCollection.sol`, `Deploy.s.sol`, `Unity.t.sol`)
- `data/` — Compacted Proof of Ink X datasets (`x_all.json`: 20,373 creators; `x_ink.json`: 10,815 Ink-only creators)
- `docs/sql/` — Supabase Postgres SQL schema and atomic RPC for X-to-wallet bindings
- `src/` — Next.js 15 App Router web app + live Ink Mainnet RPC, X verification, and attestation APIs
- `tests/` — Unit tests runnable with Node 24 (`node --experimental-strip-types --test`)

## Local Commands
```bash
# Run smart contract tests
cd contracts && forge test -vv

# Run web app unit tests
npm test

# Run web app locally
npm run dev

# Production build
npm run build
```

## X Account Verification & Stats Attestation

Minting or updating a Unity Stats NFT requires proving ownership of both an X account and an Ink Mainnet wallet, with a strict 1:1 binding (one X account per wallet, one wallet per X account).

### OAuth 2.0 PKCE Flow
1. `GET /api/x/login?return=/stats` generates a random `state` and PKCE `code_verifier` (`S256` challenge), stores them in a signed `httpOnly` cookie (`unity_x_oauth`, 10 min TTL), and redirects to `https://x.com/i/oauth2/authorize` with `scope="users.read tweet.read"`. The optional `return` query parameter is validated as a same-site relative path.
2. `GET /api/x/callback` verifies `state` using constant-time comparison, exchanges `code` at `https://api.x.com/2/oauth2/token` (HTTP Basic Auth `X_CLIENT_ID:X_CLIENT_SECRET` + `code_verifier`), calls **only** `GET https://api.x.com/2/users/me` to read `data.id` and `data.username`, immediately discards the access token (never stored or logged), sets the signed `unity_x_session` cookie (30 min TTL), and redirects back with `?x=connected` (or `?x=error`).
3. Callback URL registered in the X Developer Portal must be:
   `https://<your-domain>/api/x/callback` (or set explicitly via `X_REDIRECT_URI`; otherwise derived from `x-forwarded-proto`/`x-forwarded-host` or the request origin).

### Signed Cookies
All cookies are `httpOnly`, `SameSite=Lax`, `Secure` in production, and signed with HMAC-SHA256 (`X_SESSION_SECRET`) using purpose-separated MAC inputs and constant-time comparison (`crypto.timingSafeEqual`):
- Format: `<base64url(JSON payload)>.<base64url(HMAC-SHA256(secret, "<purpose>.<encodedPayload>"))>`
- `unity_x_oauth` (10 min): `{ state, codeVerifier, returnTo, iat, exp }`
- `unity_x_session` (30 min): `{ xUserId, username, iat, exp }`
- `unity_x_bind` (10 min): `{ xUserId, username, address, issuedAt, iat, exp }`

### Durable Binding Storage (Supabase Postgres)
Run [`docs/sql/unity_x_bindings.sql`](docs/sql/unity_x_bindings.sql) once in Supabase SQL Editor. It creates:
- `public.unity_x_bindings (x_user_id text primary key, wallet text not null unique, x_username text not null, created_at timestamptz, updated_at timestamptz)` with RLS enabled and no `anon`/`authenticated` policies.
- `public.unity_bind_x(p_x_user_id, p_wallet, p_x_username)` (`SECURITY DEFINER`, not executable by `anon`) which atomically enforces 1:1 bindings and returns `'ok'`, `'x_taken'`, or `'wallet_taken'`, handling concurrent `unique_violation` races.
- `unity_private.unity_db_secret`, in a schema PostgREST does not expose, holding only the SHA-256 hash of the server secret `UNITY_DB_SECRET`. RLS is on and `anon` has no access.
- `public.unity_bind_x_scoped(p_secret, p_x_user_id, p_wallet, p_x_username)` and `public.unity_get_x_binding(p_secret, p_x_user_id)`, `SECURITY DEFINER` wrappers with a fixed `search_path`. They refuse unless the hash of `p_secret` matches, and only these two are executable by `anon`.

The app talks to Supabase over `fetch` using `SUPABASE_URL`, `SUPABASE_ANON_KEY` and the server-only `UNITY_DB_SECRET`:
- `POST {SUPABASE_URL}/rest/v1/rpc/unity_bind_x_scoped`
- `POST {SUPABASE_URL}/rest/v1/rpc/unity_get_x_binding`

Direct reads of `public.unity_x_bindings` and calls to `public.unity_bind_x` stay closed to `anon`.

If binding storage env vars are missing or the store errors, bind and attestation endpoints **fail closed** (`503`).

### API Endpoints
- `GET /api/x/login` — Starts X OAuth 2.0 PKCE flow.
- `GET /api/x/callback` — Completes OAuth flow and sets `unity_x_session`.
- `GET /api/x/me` — Returns `{ configured, connected, username? }` from `unity_x_session`.
- `POST /api/x/logout` — Clears X auth cookies.
- `GET /api/x/bind-message?address=0x...` — Issues human-readable link message and sets `unity_x_bind` cookie.
- `POST /api/x/bind` — Verifies bind cookie freshness (<=10 min) and wallet signature (EOA via `viem` `verifyMessage`, with ERC-1271 fallback via Ink Mainnet RPC), then persists the 1:1 binding.
- `GET /api/x/binding?address=0x...` — Reports whether the connected X account is bound to `address`.
- `POST /api/attest` — Ignores any client-supplied `xHandle`. Requires configured X OAuth, signing key, contract address, valid `unity_x_session`, and matching 1:1 binding in Supabase, then signs stats for the verified `session.username`. Always fails closed (`503`) if signing or storage is unconfigured.

### Environment Variables
See `.env.example` for all variable names:
- `X_CLIENT_ID` — X OAuth 2.0 confidential client ID
- `X_CLIENT_SECRET` — X OAuth 2.0 confidential client secret
- `X_SESSION_SECRET` — High-entropy secret for HMAC-SHA256 cookie signing
- `X_REDIRECT_URI` — Optional explicit callback URL (defaults to `<origin>/api/x/callback`)
- `SUPABASE_URL` — Supabase project URL
- `SUPABASE_ANON_KEY` — Supabase anon key (used only to call the scoped RPCs)
- `UNITY_DB_SECRET` — Server-only shared secret checked by the scoped RPCs
- `ATTESTATION_SIGNER_PK` — ECDSA private key matching `UnityStatsNFT.attestationSigner`
- `NEXT_PUBLIC_STATS_NFT_ADDRESS` — Deployed `UnityStatsNFT` contract address on Ink Mainnet

## Deploying Contracts to Ink Mainnet (57073)
```bash
cd contracts
DEPLOYER_PRIVATE_KEY=0x... forge script script/Deploy.s.sol:DeployUnity --rpc-url ink --broadcast
```
Then set `NEXT_PUBLIC_STATS_NFT_ADDRESS` and `NEXT_PUBLIC_UNITY_NFT_ADDRESS` in `.env.local` (see `.env.example`).
