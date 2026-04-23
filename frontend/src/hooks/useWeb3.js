import { useState, useEffect, useCallback } from 'react';
import { ethers } from 'ethers';
import CarbonCreditManagerABI from '../utils/CarbonCreditManagerABI.json';

const CONTRACT_ADDRESS = import.meta.env.REACT_APP_CONTRACT_ADDRESS || '0x0000000000000000000000000000000000000000';

// Polygon Mumbai chain config
const POLYGON_MUMBAI = {
  chainId: '0x13881', // 80001 in hex
  chainName: 'Polygon Mumbai',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18
  },
  rpcUrls: ['https://polygon-mumbai.g.alchemy.com/v2/'],
  blockExplorerUrls: ['https://mumbai.polygonscan.com/']
};

/**
 * Custom hook for Web3/MetaMask integration
 */
export function useWeb3() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [contract, setContract] = useState(null);
  const [provider, setProvider] = useState(null);
  const [signer, setSigner] = useState(null);
  const [error, setError] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);

  /**
   * Check if MetaMask is installed
   */
  const isMetaMaskInstalled = useCallback(() => {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
  }, []);

  /**
   * Switch to Polygon Mumbai network
   */
  const switchToMumbai = useCallback(async () => {
    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: POLYGON_MUMBAI.chainId }],
      });
      return true;
    } catch (switchError) {
      // Chain not added, need to add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [POLYGON_MUMBAI],
          });
          return true;
        } catch (addError) {
          throw new Error('Failed to add Polygon Mumbai network');
        }
      }
      throw new Error('Failed to switch network');
    }
  }, []);

  /**
   * Connect wallet
   */
  const connectWallet = useCallback(async () => {
    if (!isMetaMaskInstalled()) {
      setError({
        type: 'NO_METAMASK',
        message: 'MetaMask is not installed. Please install it to use this application.'
      });
      return { success: false, error: 'MetaMask not installed' };
    }

    setIsConnecting(true);
    setError(null);

    try {
      // Request account access
      const accounts = await window.ethereum.request({
        method: 'eth_requestAccounts'
      });

      if (accounts.length === 0) {
        throw new Error('No accounts returned');
      }

      const selectedAccount = accounts[0];
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const network = await provider.getNetwork();

      setAccount(selectedAccount);
      setChainId(network.chainId.toString());
      setProvider(provider);
      setSigner(signer);
      setIsConnected(true);

      // Create contract instance
      const contractInstance = new ethers.Contract(
        CONTRACT_ADDRESS,
        CarbonCreditManagerABI,
        signer
      );
      setContract(contractInstance);

      // Check if on correct network, switch if not
      if (network.chainId.toString() !== '80001') {
        await switchToMumbai();
      }

      return { success: true, account: selectedAccount };
    } catch (err) {
      console.error('Failed to connect wallet:', err);

      if (err.code === 4001) {
        setError({
          type: 'USER_REJECTED',
          message: 'You rejected the connection request.'
        });
      } else {
        setError({
          type: 'CONNECTION_ERROR',
          message: err.message || 'Failed to connect wallet'
        });
      }

      return { success: false, error: err.message };
    } finally {
      setIsConnecting(false);
    }
  }, [isMetaMaskInstalled, switchToMumbai]);

  /**
   * Disconnect wallet
   */
  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setIsConnected(false);
    setContract(null);
    setProvider(null);
    setSigner(null);
    setError(null);
  }, []);

  /**
   * Handle account changes
   */
  useEffect(() => {
    if (!isMetaMaskInstalled()) return;

    const handleAccountsChanged = (accounts) => {
      if (accounts.length === 0) {
        disconnectWallet();
      } else if (accounts[0] !== account) {
        setAccount(accounts[0]);
        // Reinitialize contract with new signer
        if (provider) {
          provider.getSigner().then(newSigner => {
            setSigner(newSigner);
            const newContract = new ethers.Contract(
              CONTRACT_ADDRESS,
              CarbonCreditManagerABI,
              newSigner
            );
            setContract(newContract);
          });
        }
      }
    };

    const handleChainChanged = (newChainId) => {
      setChainId(newChainId);
      // Reload on chain change to ensure clean state
      window.location.reload();
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [account, provider, isMetaMaskInstalled, disconnectWallet]);

  /**
   * Auto-reconnect on page load
   */
  useEffect(() => {
    const checkConnection = async () => {
      if (!isMetaMaskInstalled()) return;

      try {
        const accounts = await window.ethereum.request({
          method: 'eth_accounts'
        });

        if (accounts.length > 0) {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const signer = await provider.getSigner();
          const network = await provider.getNetwork();

          setAccount(accounts[0]);
          setChainId(network.chainId.toString());
          setProvider(provider);
          setSigner(signer);
          setIsConnected(true);

          const contractInstance = new ethers.Contract(
            CONTRACT_ADDRESS,
            CarbonCreditManagerABI,
            signer
          );
          setContract(contractInstance);
        }
      } catch (err) {
        console.error('Auto-reconnect failed:', err);
      }
    };

    checkConnection();
  }, [isMetaMaskInstalled]);

  return {
    account,
    chainId,
    isConnected,
    contract,
    provider,
    signer,
    error,
    isConnecting,
    isMetaMaskInstalled: isMetaMaskInstalled(),
    connectWallet,
    disconnectWallet,
    switchToMumbai
  };
}

export default useWeb3;
