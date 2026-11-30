import { useState } from 'react';
import { Contract, ethers } from 'ethers';
import { useWallet } from '../context/useWallet';

const PLACEHOLDER_MARKETPLACE_ADDRESS = '0x1234567890123456789012345678901234567890';
const PLACEHOLDER_NFT_ADDRESS = '0x0987654321098765432109876543210987654321';

export const MARKETPLACE_CONFIG = {
  ADDRESS: import.meta.env.VITE_MARKETPLACE_ADDRESS || PLACEHOLDER_MARKETPLACE_ADDRESS,
  ABI: [
    'function listNFT(uint256 tokenId, uint256 price) external returns (uint256)',
    'function purchaseNFT(uint256 listingId) external payable',
    'function cancelListing(uint256 listingId) external',
    'function updateListingPrice(uint256 listingId, uint256 newPrice) external',
    'function makeOffer(uint256 tokenId, uint256 duration) external payable',
    'function acceptOffer(uint256 offerId) external',
    'function listings(uint256 listingId) external view returns (uint256 listingId, uint256 tokenId, address seller, uint256 price, bool active, uint256 listedAt)',
    'function marketplaceFee() external view returns (uint256)',
    'event NFTListed(uint256 indexed listingId, uint256 indexed tokenId, address indexed seller, uint256 price)',
    'event NFTSold(uint256 indexed saleId, uint256 indexed tokenId, address indexed seller, address buyer, uint256 price)',
    'event ListingCancelled(uint256 indexed listingId, uint256 indexed tokenId, address indexed seller)',
  ]
};

export const NFT_CONFIG = {
  ADDRESS: import.meta.env.VITE_NFT_ADDRESS || PLACEHOLDER_NFT_ADDRESS,
  ABI: [
    'function approve(address to, uint256 tokenId) external',
    'function setApprovalForAll(address operator, bool _approved) external',
    'function isApprovedForAll(address owner, address operator) external view returns (bool)',
    'function ownerOf(uint256 tokenId) external view returns (address)',
  ]
};

export const useMarketplace = () => {
  const { signer, walletAddress, isMetaMaskInstalled } = useWallet();
  const [transactionPending, setTransactionPending] = useState(false);
  const [transactionHash, setTransactionHash] = useState(null);
  const [error, setError] = useState(null);

  const getMarketplaceContract = () => {
    if (!signer) throw new Error('Wallet not connected');
    if (
      !MARKETPLACE_CONFIG.ADDRESS ||
      MARKETPLACE_CONFIG.ADDRESS === PLACEHOLDER_MARKETPLACE_ADDRESS ||
      !ethers.isAddress(MARKETPLACE_CONFIG.ADDRESS)
    ) {
      throw new Error('Marketplace contract address is not configured. Set VITE_MARKETPLACE_ADDRESS in .env.local.');
    }
    return new Contract(MARKETPLACE_CONFIG.ADDRESS, MARKETPLACE_CONFIG.ABI, signer);
  };

  const getNFTContract = () => {
    if (!signer) throw new Error('Wallet not connected');
    if (
      !NFT_CONFIG.ADDRESS ||
      NFT_CONFIG.ADDRESS === PLACEHOLDER_NFT_ADDRESS ||
      !ethers.isAddress(NFT_CONFIG.ADDRESS)
    ) {
      throw new Error('NFT contract address is not configured. Set VITE_NFT_ADDRESS in .env.local.');
    }
    return new Contract(NFT_CONFIG.ADDRESS, NFT_CONFIG.ABI, signer);
  };

  const buyNFT = async (listingId, priceInMatic) => {
    setError(null);
    setTransactionHash(null);
    setTransactionPending(true);

    try {
      if (!signer) {
        throw new Error('Please connect your wallet first');
      }

      if (!isMetaMaskInstalled()) {
        throw new Error('MetaMask is not installed');
      }

      const marketplace = getMarketplaceContract();
      
      const priceInWei = ethers.parseEther(priceInMatic.toString());

      console.log('Executing purchase:', {
        listingId,
        priceInMatic,
        priceInWei: priceInWei.toString(),
      });

      const tx = await marketplace.purchaseNFT(listingId, {
        value: priceInWei,
        gasLimit: 300000,
      });

      setTransactionHash(tx.hash);
      console.log('Transaction sent:', tx.hash);

      const receipt = await tx.wait();
      const txHash = receipt.hash || tx.hash;

      if (receipt.status === 1) {
        console.log('Transaction confirmed:', txHash);
        return {
          success: true,
          hash: txHash,
          blockNumber: receipt.blockNumber,
        };
      } else {
        throw new Error('Transaction failed');
      }
    } catch (err) {
      console.error('Purchase error:', err);
      const errorMessage = err?.reason || err?.message || 'Failed to purchase NFT';
      setError(errorMessage);
      throw err;
    } finally {
      setTransactionPending(false);
    }
  };

  const listNFT = async (tokenId, priceInMatic) => {
    setError(null);
    setTransactionHash(null);
    setTransactionPending(true);

    try {
      if (!signer) {
        throw new Error('Please connect your wallet first');
      }

      const nftContract = getNFTContract();
      const isApproved = await nftContract.isApprovedForAll(walletAddress, MARKETPLACE_CONFIG.ADDRESS);

      if (!isApproved) {
        console.log('Approving marketplace for NFT transfers...');
        const approveTx = await nftContract.setApprovalForAll(MARKETPLACE_CONFIG.ADDRESS, true);
        await approveTx.wait();
        console.log('Approval confirmed');
      }

      const marketplace = getMarketplaceContract();
      const priceInWei = ethers.parseEther(priceInMatic.toString());

      const tx = await marketplace.listNFT(tokenId, priceInWei);
      setTransactionHash(tx.hash);

      const receipt = await tx.wait();
      const txHash = receipt.hash || tx.hash;

      if (receipt.status === 1) {
        return {
          success: true,
          hash: txHash,
          blockNumber: receipt.blockNumber,
        };
      } else {
        throw new Error('Transaction failed');
      }
    } catch (err) {
      console.error('List NFT error:', err);
      const errorMessage = err?.reason || err?.message || 'Failed to list NFT';
      setError(errorMessage);
      throw err;
    } finally {
      setTransactionPending(false);
    }
  };

  const cancelListing = async (listingId) => {
    setError(null);
    setTransactionHash(null);
    setTransactionPending(true);

    try {
      if (!signer) {
        throw new Error('Please connect your wallet first');
      }

      const marketplace = getMarketplaceContract();
      const tx = await marketplace.cancelListing(listingId);
      setTransactionHash(tx.hash);

      const receipt = await tx.wait();
      const txHash = receipt.hash || tx.hash;

      if (receipt.status === 1) {
        return {
          success: true,
          hash: txHash,
        };
      } else {
        throw new Error('Transaction failed');
      }
    } catch (err) {
      console.error('Cancel listing error:', err);
      setError(err?.message || 'Failed to cancel listing');
      throw err;
    } finally {
      setTransactionPending(false);
    }
  };

  const makeOffer = async (tokenId, priceInMatic, durationInDays = 7) => {
    setError(null);
    setTransactionHash(null);
    setTransactionPending(true);

    try {
      if (!signer) {
        throw new Error('Please connect your wallet first');
      }

      const marketplace = getMarketplaceContract();
      const priceInWei = ethers.parseEther(priceInMatic.toString());
      const durationInSeconds = durationInDays * 24 * 60 * 60;

      const tx = await marketplace.makeOffer(tokenId, durationInSeconds, {
        value: priceInWei,
      });
      setTransactionHash(tx.hash);

      const receipt = await tx.wait();
      const txHash = receipt.hash || tx.hash;

      if (receipt.status === 1) {
        return {
          success: true,
          hash: txHash,
        };
      } else {
        throw new Error('Transaction failed');
      }
    } catch (err) {
      console.error('Make offer error:', err);
      setError(err?.message || 'Failed to make offer');
      throw err;
    } finally {
      setTransactionPending(false);
    }
  };

  return {
    buyNFT,
    listNFT,
    cancelListing,
    makeOffer,
    transactionPending,
    transactionHash,
    error,
  };
};
