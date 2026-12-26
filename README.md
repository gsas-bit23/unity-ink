# Unity — Inkchain Community Stats & 1,111 NFT Collection

Unity is an Ink Mainnet (Chain ID `57073`) community hub and gated 1,111-supply NFT collection proving the strength of the Ink community onchain.

## Structure
- `contracts/` — Foundry project (`UnityStatsNFT.sol`, `UnityCollection.sol`, `Deploy.s.sol`, `Unity.t.sol`)
- `data/` — Compacted Proof of Ink X datasets (`x_all.json`: 20,373 creators; `x_ink.json`: 10,815 Ink-only creators)
- `src/` — Next.js 15 App Router web app + live Ink Mainnet RPC & X lookup APIs

## Local Commands
```bash
# Run smart contract tests
cd contracts && forge test -vv

# Run web app locally
npm run dev

# Production build
npm run build
```

## Deploying Contracts to Ink Mainnet (57073)
```bash
cd contracts
DEPLOYER_PRIVATE_KEY=0x... forge script script/Deploy.s.sol:DeployUnity --rpc-url ink --broadcast
```
Then set `NEXT_PUBLIC_STATS_NFT_ADDRESS` and `NEXT_PUBLIC_UNITY_NFT_ADDRESS` in `.env.local` (see `.env.example`).
