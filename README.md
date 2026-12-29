# Unity — Inkchain Community Stats & 1,111 NFT Collection

Unity is an Ink Mainnet (Chain ID `57073`) community stats hub, Proof of Ink leaderboard, and 1,111-supply NFT collection celebrating the Ink community.

> **OpenSea mint:** [Unity on OpenSea](https://opensea.io/collection/unity-937004635), contract 0xbabdf79b98b3c637fbbcb9796cf4315f598e1868 on Ink Mainnet (57073). Free mint (network gas applies), 1,111 supply, 1 per wallet in each phase. Top 5 holders: 29 Dec 2026 23:00 to 30 Dec 2026 01:00 PKT. Public: 30 Dec 2026 01:00 to 6 Jan 2027 01:00 PKT. Art remains hidden until a later reveal.
>
> **Status note:** Unity Stats NFT minting is closed on Ink Mainnet (0 minted). The Stats NFT mint flow and Phase 2 have been removed from the website, and `/api/attest` fails closed with HTTP `410` (`"Stats NFT minting is closed"`). X rank lookup, live Ink Mainnet wallet stats, the Proof of Ink leaderboard, and the Top 5 holder WL eligibility checker remain active.

## Structure
- `contracts/` — Foundry project (`UnityStatsNFT.sol`, `UnityCollection.sol`, `Deploy.s.sol`, `Unity.t.sol`)
- `data/` — Compacted Proof of Ink X datasets (`x_all.json`: 20,373 creators; `x_ink.json`: 10,815 Ink-only creators)
- `docs/sql/` — Supabase Postgres SQL schema and atomic RPC for X-to-wallet bindings
- `scripts/` — Allowlist snapshot script for Phase 1 Top 5 Ink NFT holders (`snapshot-allowlists.mjs`)
- `src/` — Next.js 15 App Router web app + live Ink Mainnet RPC, leaderboard, and WL check APIs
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

## API Endpoints
- `GET /api/x-stats?handle=<handle>` — Looks up Proof of Ink X rank and score.
- `GET /api/onchain?address=0x...` — Reads live Ink Mainnet wallet activity and onchain score.
- `GET /api/leaderboard?tab=ink|all&q=&page=1&limit=25` — Queries the Proof of Ink leaderboard.
- `GET /api/wl-check?address=0x...` — Checks live Ink Mainnet balances across the Top 5 Ink NFT collections (WIRED, QUOTRONS, Templars of the Storm, THINKERS_, Primordia) to show current holdings. The Top 5 holder phase uses the saved OpenSea allowlist of 2,207 wallets.
- `POST /api/attest` (and `GET /api/attest`) — Permanently closed; always fails closed with HTTP `410` `{ "error": "Stats NFT minting is closed" }`. No endpoint issues attestations.

## Allowlist Snapshot Script
```bash
node scripts/snapshot-allowlists.mjs
node scripts/snapshot-allowlists.mjs --out <dir>
node scripts/snapshot-allowlists.mjs --exclude-contracts
```
Generates `allowlist-phase1-gtd-top5.csv` and `allowlist-phase1-summary.json` for Phase 1 Top 5 Ink NFT holders (deduplicated strictly to 1 WL spot per wallet).

## X Account Verification Helpers (Inactive for Minting)
The repository retains the X OAuth 2.0 PKCE and Supabase binding helper routes/tests (`/api/x/*`, `docs/sql/unity_x_bindings.sql`), but they are not wired to minting and cannot issue attestations.
