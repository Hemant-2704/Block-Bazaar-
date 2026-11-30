# Block Bazaar

**An NFT art marketplace for discovering artwork, exploring creator profiles, and connecting a wallet.** The app stores marketplace records in Supabase and pins artwork and metadata to IPFS through Pinata. Two Solidity contracts handle NFT ownership and marketplace transactions.

[Live site][live] · [Audit preview][preview] · [Project report](docs/PROJECT_REPORT.md) · [Issues][issues]

## Screenshots

| Homepage | Explore and search |
| --- | --- |
| ![Block Bazaar homepage with links to explore and create artwork](docs/media/homepage.webp) | ![Explore page showing a filtered marketplace listing](docs/media/explore.webp) |

## Demo

The walkthrough shows the homepage, a marketplace search, and the resulting listing. [Open the live demo][live] to browse the marketplace yourself.

![Block Bazaar browse demo showing the homepage, Explore search, and listing details](docs/media/browse-demo.gif)

## Explore the app

| Page | What you can do |
| --- | --- |
| [Explore][explore] | Browse artwork and open individual NFT listings. |
| [Artists][artists] | Find creators and view their artwork. |
| [Create][create] | Upload artwork and enter its metadata. |
| [Contracts][contracts] | View information about the NFT and marketplace contracts. |

**Deployment status.** The audit preview requires Vercel access. The two audited contracts have compiled successfully and are awaiting deployment to Polygon Amoy. Wallet transactions need the deployed contract addresses.

## Run locally

Use Node.js 24 and npm. MetaMask is needed for wallet flows.

```sh
git clone https://github.com/Hemant-2704/Block-Bazaar-.git
cd Block-Bazaar-
npm ci
```

For API features, initialize your Supabase project with [SUPABASE_SCHEMA.sql](SUPABASE_SCHEMA.sql) and create `.env.local` in the repository root. Use these variable names with your own values.

| Variable | Used for |
| --- | --- |
| `SUPABASE_URL` | Supabase project endpoint |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-side access to Supabase |
| `PINATA_JWT` | Server-side IPFS uploads |
| `VITE_NFT_ADDRESS` | Public NFT contract address, required for on-chain actions |
| `VITE_MARKETPLACE_ADDRESS` | Public marketplace contract address, required for on-chain actions |

Keep service credentials in server-side variables. Vite exposes variables with a `VITE_` prefix to browser code.

```sh
npm run dev
```

Open [localhost:5173](http://localhost:5173). The dev server also serves the local `/api` routes. Run `npm run lint` to check the source and `npm run build` to build the app into `dist/`.

## Repository map

| Path | What it contains |
| --- | --- |
| [src/](src/) | React pages, wallet state, and marketplace interactions |
| [api/](api/) | Vercel endpoints for artwork, profiles, activity, purchases, and IPFS |
| [contracts/](contracts/) | ERC-721 NFT and marketplace contracts |
| [docs/](docs/) | Project architecture, audit changes, and verification results |
| [vercel.json](vercel.json) | Routing for the frontend and API |

## Deploy the contracts

The audited build used Solidity **0.8.20**, OpenZeppelin **5.0.2**, and **200 optimizer runs**.

1. Select **Polygon Amoy** (chain ID **80002**) in your wallet.
2. Deploy [BlockBazaarNFT.sol](contracts/BlockBazaarNFT.sol). It takes no constructor arguments and assigns ownership to the deployer.
3. Deploy [BlockBazaarMarketplace.sol](contracts/BlockBazaarMarketplace.sol). Supply the NFT contract address as `_nftContract` and the public fee-recipient address as `_feeRecipient`.
4. Set the two public contract addresses in the target environment. Restart Vite locally or redeploy the Vercel app so the frontend picks them up.

[live]: https://block-bazaar-eosin.vercel.app
[preview]: https://block-bazaar-oly66uwox-hemantrathore2704-8355s-projects.vercel.app
[explore]: https://block-bazaar-eosin.vercel.app/explore
[artists]: https://block-bazaar-eosin.vercel.app/artists
[create]: https://block-bazaar-eosin.vercel.app/create
[contracts]: https://block-bazaar-eosin.vercel.app/contracts
[issues]: https://github.com/Hemant-2704/Block-Bazaar-/issues
