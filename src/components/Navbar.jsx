import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Wallet, Menu, X, Zap, Cloud, AlertCircle, RefreshCw } from 'lucide-react';
import { useWallet } from '../context/useWallet';

const Navbar = () => {
  const {
    walletConnected,
    walletAddress,
    connectWallet,
    switchAccount,
    disconnectWallet,
    isLoading,
    error,
    isMetaMaskInstalled,
  } = useWallet();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showError, setShowError] = useState(false);
  const location = useLocation();

  const handleWalletClick = async () => {
    if (walletConnected) {
      disconnectWallet();
    } else {
      if (!isMetaMaskInstalled()) {
        setShowError(true);
        setTimeout(() => setShowError(false), 5000);
        return;
      }
      await connectWallet();
      if (error) {
        setShowError(true);
        setTimeout(() => setShowError(false), 5000);
      }
    }
  };

  const navLinks = [
    { path: '/', label: 'Home' },
    { path: '/explore', label: 'Explore' },
    { path: '/artists', label: 'Artists' },
    { path: '/create', label: 'Create' },
    { path: '/about', label: 'About' },
  ];

  const formatAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass-effect">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-2 group">
            <div className="w-10 h-10 bg-gradient-to-br from-[#e91e8c] to-[#c41575] rounded-lg flex items-center justify-center animate-pulse-glow">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">BLOCK BAZAAR</span>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-sm font-medium transition-colors hover:text-[#e91e8c] ${
                  location.pathname === link.path ? 'text-[#e91e8c]' : 'text-gray-300'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            {showError && error && (
              <div className="hidden lg:flex items-center space-x-2 px-3 py-2 bg-red-500/20 text-red-400 text-xs rounded-lg border border-red-500/30">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleWalletClick}
              disabled={isLoading}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                walletConnected
                  ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30'
                  : 'btn-primary text-white hover:shadow-lg'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <Wallet className="w-4 h-4" />
              <span className="hidden sm:inline">
                {isLoading
                  ? 'Connecting...'
                  : walletConnected
                  ? formatAddress(walletAddress)
                  : 'Connect Wallet'}
              </span>
            </button>

            {walletConnected && (
              <>
                <button
                  onClick={switchAccount}
                  disabled={isLoading}
                  title="Switch MetaMask Account"
                  className="flex items-center space-x-1.5 px-3 py-2 rounded-lg bg-[#1f1f1f] text-gray-300 hover:text-[#e91e8c] transition-colors text-sm disabled:opacity-50"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span className="hidden lg:inline">Switch</span>
                </button>
                <Link
                  to="/profile"
                  className="hidden sm:flex items-center space-x-2 px-4 py-2 rounded-lg bg-[#1f1f1f] text-gray-300 hover:text-[#e91e8c] transition-colors"
                >
                  <span>Profile</span>
                </Link>
              </>
            )}

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 text-gray-300 hover:text-[#e91e8c]"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden glass-effect border-t border-[#1f1f1f]">
          <div className="px-4 py-4 space-y-3">
            {showError && error && (
              <div className="flex items-center space-x-2 p-3 bg-red-500/20 text-red-400 text-xs rounded-lg border border-red-500/30">
                <AlertCircle className="w-3 h-3 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-2 text-sm font-medium ${
                  location.pathname === link.path ? 'text-[#e91e8c]' : 'text-gray-300'
                }`}
              >
                {link.label}
              </Link>
            ))}
            {walletConnected && (
              <>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    switchAccount();
                  }}
                  className="block w-full text-left py-2 text-sm font-medium text-gray-300 hover:text-[#e91e8c]"
                >
                  Switch Account
                </button>
                <Link
                  to="/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 text-sm font-medium text-[#e91e8c]"
                >
                  My Profile
                </Link>
              </>
            )}
            <Link
              to="/ipfs"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center space-x-2 py-2 text-sm font-medium text-blue-400 hover:text-blue-300"
            >
              <Cloud className="w-4 h-4" />
              <span>IPFS Storage</span>
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
