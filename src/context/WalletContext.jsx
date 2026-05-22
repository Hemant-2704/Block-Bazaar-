import React, { createContext, useState, useCallback, useEffect } from 'react';
import { BrowserProvider } from 'ethers';

export const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [walletConnected, setWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('');
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const isMetaMaskInstalled = () => {
    return typeof window !== 'undefined' && window.ethereum !== undefined;
  };

  const connectWallet = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (!isMetaMaskInstalled()) {
        throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
      }

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (accounts.length === 0) {
        throw new Error('No accounts found. Please connect an account in MetaMask.');
      }

      const account = accounts[0];
      const ethProvider = new BrowserProvider(window.ethereum);
      const ethSigner = await ethProvider.getSigner();
      const network = await ethProvider.getNetwork();

      setWalletAddress(account);
      setProvider(ethProvider);
      setSigner(ethSigner);
      setChainId(Number(network.chainId));
      setWalletConnected(true);

      localStorage.setItem('walletAddress', account);
      localStorage.setItem('walletConnected', 'true');
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
      setWalletConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setWalletAddress('');
    setProvider(null);
    setSigner(null);
    setChainId(null);
    setWalletConnected(false);
    setError(null);
    localStorage.removeItem('walletAddress');
    localStorage.removeItem('walletConnected');
  }, []);

  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else if (accounts[0] !== walletAddress) {
        setWalletAddress(accounts[0]);
        localStorage.setItem('walletAddress', accounts[0]);
      }
    };

    const handleChainChanged = (chainIdHex) => {
      setChainId(Number(chainIdHex));
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
      window.ethereum.removeListener('chainChanged', handleChainChanged);
    };
  }, [walletAddress, disconnectWallet]);

  useEffect(() => {
    const savedConnected = localStorage.getItem('walletConnected');
    const savedAddress = localStorage.getItem('walletAddress');

    if (savedConnected === 'true' && savedAddress && isMetaMaskInstalled()) {
      connectWallet();
    }
  }, [connectWallet]);

  const value = {
    walletConnected,
    walletAddress,
    provider,
    signer,
    chainId,
    error,
    isLoading,
    connectWallet,
    disconnectWallet,
    isMetaMaskInstalled,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
