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

  const syncWalletAccount = useCallback(async (account) => {
    if (!account || !isMetaMaskInstalled()) return;
    const ethProvider = new BrowserProvider(window.ethereum);
    const ethSigner = await ethProvider.getSigner(account);
    const network = await ethProvider.getNetwork();

    setWalletAddress(account);
    setProvider(ethProvider);
    setSigner(ethSigner);
    setChainId(Number(network.chainId));
    setWalletConnected(true);
    setError(null);

    localStorage.setItem('walletAddress', account);
    localStorage.setItem('walletConnected', 'true');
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

      if (!accounts || accounts.length === 0) {
        throw new Error('No accounts found. Please connect an account in MetaMask.');
      }

      await syncWalletAccount(accounts[0]);
    } catch (err) {
      console.error('Error connecting wallet:', err);
      setError(err.message || 'Failed to connect wallet');
      setWalletConnected(false);
    } finally {
      setIsLoading(false);
    }
  }, [syncWalletAccount]);

  const switchAccount = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (!isMetaMaskInstalled()) {
        throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
      }

      await window.ethereum.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }],
      });

      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts',
      });

      if (!accounts || accounts.length === 0) {
        disconnectWallet();
        return;
      }

      await syncWalletAccount(accounts[0]);
    } catch (err) {
      if (err?.code !== 4001) {
        console.error('Error switching account:', err);
        setError(err.message || 'Failed to switch account');
      }
    } finally {
      setIsLoading(false);
    }
  }, [disconnectWallet, syncWalletAccount]);

  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = async (accounts) => {
      if (!accounts || accounts.length === 0) {
        disconnectWallet();
        return;
      }

      try {
        await syncWalletAccount(accounts[0]);
      } catch (err) {
        console.error('Error updating switched account:', err);
        setError(err.message || 'Failed to switch wallet account');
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
  }, [disconnectWallet, syncWalletAccount]);

  useEffect(() => {
    const restoreSession = async () => {
      const savedConnected = localStorage.getItem('walletConnected');
      if (savedConnected !== 'true' || !isMetaMaskInstalled()) return;

      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts && accounts.length > 0) {
          await syncWalletAccount(accounts[0]);
        } else {
          disconnectWallet();
        }
      } catch (err) {
        console.error('Error restoring wallet session:', err);
      }
    };

    restoreSession();
  }, [disconnectWallet, syncWalletAccount]);

  const value = {
    walletConnected,
    walletAddress,
    provider,
    signer,
    chainId,
    error,
    isLoading,
    connectWallet,
    switchAccount,
    disconnectWallet,
    isMetaMaskInstalled,
  };

  return (
    <WalletContext.Provider value={value}>
      {children}
    </WalletContext.Provider>
  );
};
