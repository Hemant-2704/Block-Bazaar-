# Block Bazaar project report

## Purpose

Block Bazaar brings NFT artwork discovery, creator profiles, and marketplace activity into one application. The project combines a web interface, a metadata API, IPFS storage, and Solidity contracts for NFT ownership and marketplace transactions.

## Architecture

| Layer | Implementation |
| --- | --- |
| Web interface | React and Vite render marketplace browsing, artwork details, profiles, and creation views. |
| Wallet | MetaMask and ethers handle account changes and contract calls. |
| API | Vercel functions expose NFT records, activity, profiles, purchases, and IPFS uploads. Vite serves the same API paths during local development. |
| Data and storage | Supabase stores application records. Pinata pins artwork and metadata to IPFS. |
| Contracts | The NFT contract implements ERC-721 with token metadata. The marketplace contract references the NFT contract and sends marketplace fees to the address supplied at deployment. |

The browser reads listing and activity data through the API. Artwork creation uploads content and metadata through the IPFS endpoint. Wallet-signed marketplace actions depend on valid contract addresses for the selected network.

## Audit changes

- Added API input validation, missing-record handling, and transaction hash persistence.
- Fixed wallet account switching and receipt handling. Marketplace actions reject placeholder contract addresses.
- Updated the contracts for Solidity 0.8.20 and OpenZeppelin 5.0.2, and corrected the marketplace approval check and payment handling.
- Moved service credentials out of the Vercel source configuration. Preview credentials are stored in Vercel's server-side environment.

## Verification and deployment status

- The application built locally and on Vercel. Both contracts compiled locally with Solidity 0.8.20 and 200 optimizer runs.
- The [Vercel preview](https://block-bazaar-oly66uwox-hemantrathore2704-8355s-projects.vercel.app) returned HTTP 200 for the homepage, contracts page, NFT API, activity API, and IPFS health endpoint.
- Those checks covered page and API availability. Polygon Amoy deployment and wallet transaction testing are pending.

The Amoy deployment sequence is to deploy the NFT, deploy the marketplace with the NFT and fee-recipient addresses, then configure the two public contract addresses and verify the application against the deployed contracts.

## Project references

- [Local setup and project links](../README.md)
- [Supabase schema](../SUPABASE_SCHEMA.sql)
- [NFT contract](../contracts/BlockBazaarNFT.sol)
- [Marketplace contract](../contracts/BlockBazaarMarketplace.sol)
