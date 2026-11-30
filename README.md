# Block Bazaar

Block Bazaar is an NFT art marketplace built with React, Vite, Solidity, and Polygon. The Vercel API uses Supabase for marketplace data and Pinata for IPFS uploads.

- [Live website](https://block-bazaar-eosin.vercel.app)
- [Audit fixes preview](https://block-bazaar-oly66uwox-hemantrathore2704-8355s-projects.vercel.app)
- [Contract information](https://block-bazaar-eosin.vercel.app/contracts)
- [Project report](docs/PROJECT_REPORT.md)
- [GitHub issues](https://github.com/Hemant-2704/Block-Bazaar-/issues)

The audit fixes preview requires Vercel access. The audited NFT and marketplace contracts are awaiting deployment to Polygon Amoy.

## Run locally

Install dependencies and start Vite.

    npm ci
    npm run dev

Open http://localhost:5173. Add the following settings to a local `.env.local` file.

| Variable | Purpose |
| --- | --- |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side credential for the API |
| `PINATA_JWT` | Server-side credential for IPFS uploads |
| `VITE_NFT_ADDRESS` | Public address of the deployed NFT contract |
| `VITE_MARKETPLACE_ADDRESS` | Public address of the deployed marketplace contract |

The Supabase schema is in [SUPABASE_SCHEMA.sql](SUPABASE_SCHEMA.sql). Configure server credentials without a `VITE_` prefix because Vite exposes prefixed values to browser code.

## Contracts

- [BlockBazaarNFT.sol](contracts/BlockBazaarNFT.sol)
- [BlockBazaarMarketplace.sol](contracts/BlockBazaarMarketplace.sol)

The contracts were compiled with Solidity 0.8.20 and OpenZeppelin 5.0.2. For an Amoy deployment (chain ID 80002), deploy the NFT first. Then deploy the marketplace with the NFT address and the public fee-recipient address.

## Checks

    npm run lint
    npm run build

The [Vercel configuration](vercel.json) serves the React app and preserves the API routes.
