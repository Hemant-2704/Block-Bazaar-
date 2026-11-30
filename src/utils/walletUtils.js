import { ethers } from 'ethers';

export const NETWORK_IDS = {
  ETHEREUM: 1,
  GOERLI: 5,
  SEPOLIA: 11155111,
  POLYGON: 137,
  POLYGON_AMOY: 80002,
  MUMBAI: 80001,
  BSC: 56,
  BSC_TESTNET: 97,
};

export const NETWORK_NAMES = {
  1: 'Ethereum Mainnet',
  5: 'Goerli Testnet',
  11155111: 'Sepolia Testnet',
  137: 'Polygon Mainnet',
  80002: 'Polygon Amoy Testnet',
  80001: 'Mumbai Testnet (Deprecated)',
  56: 'Binance Smart Chain',
  97: 'BSC Testnet',
};

export const POLYGON_NETWORK_CONFIGS = {
  137: {
    chainId: '0x89',
    chainName: 'Polygon Mainnet',
    nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
    rpcUrls: ['https://polygon-rpc.com/'],
    blockExplorerUrls: ['https://polygonscan.com/'],
  },
  80002: {
    chainId: '0x13882',
    chainName: 'Polygon Amoy Testnet',
    nativeCurrency: { name: 'POL', symbol: 'POL', decimals: 18 },
    rpcUrls: ['https://rpc-amoy.polygon.technology/'],
    blockExplorerUrls: ['https://amoy.polygonscan.com/'],
  },
};

export const isMetaMaskInstalled = () => {
  return typeof window !== 'undefined' && window.ethereum !== undefined;
};

export const isNetworkConnected = (targetChainId) => {
  if (!isMetaMaskInstalled()) return false;
  return window.ethereum.chainId === `0x${targetChainId.toString(16)}`;
};

export const switchNetwork = async (targetChainId) => {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed');
  }

  const chainIdHex = `0x${targetChainId.toString(16)}`;

  try {
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: chainIdHex }],
    });
  } catch (error) {
    if (error.code === 4902) {
      throw new Error(`Chain ${targetChainId} is not available in MetaMask. Please add it manually.`);
    }
    throw error;
  }
};

export const addNetwork = async (networkConfig) => {
  if (!isMetaMaskInstalled()) {
    throw new Error('MetaMask is not installed');
  }

  try {
    await window.ethereum.request({
      method: 'wallet_addEthereumChain',
      params: [networkConfig],
    });
  } catch (error) {
    if (error.code !== 4001) {
      throw error;
    }
  }
};

export const formatAddress = (address) => {
  if (!address) return '';
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
};

export const isValidAddress = (address) => {
  return ethers.isAddress(address);
};

export const formatEther = (wei) => {
  try {
    return ethers.formatEther(wei);
  } catch (error) {
    console.error('Error formatting ether:', error);
    return '0';
  }
};

export const parseEther = (ether) => {
  try {
    return ethers.parseEther(ether);
  } catch (error) {
    console.error('Error parsing ether:', error);
    return '0';
  }
};

export const signMessage = async (signer, message) => {
  try {
    const signature = await signer.signMessage(message);
    return signature;
  } catch (error) {
    console.error('Error signing message:', error);
    throw error;
  }
};

export const getNetworkName = (chainId) => {
  return NETWORK_NAMES[chainId] || `Unknown Network (${chainId})`;
};

export const isMainnet = (chainId) => {
  return chainId === NETWORK_IDS.ETHEREUM || chainId === NETWORK_IDS.POLYGON || chainId === NETWORK_IDS.BSC;
};

export const isTestnet = (chainId) => {
  return [
    NETWORK_IDS.GOERLI,
    NETWORK_IDS.SEPOLIA,
    NETWORK_IDS.POLYGON_AMOY,
    NETWORK_IDS.MUMBAI,
    NETWORK_IDS.BSC_TESTNET,
  ].includes(chainId);
};
