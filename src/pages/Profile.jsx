import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, Package, ShoppingBag, TrendingUp, ExternalLink, Edit2, X, Check } from 'lucide-react';
import { useWallet } from '../context/useWallet';

const Profile = () => {
  const { walletAddress } = useWallet();
  const [ownedNFTs, setOwnedNFTs] = useState([]);
  const [createdNFTs, setCreatedNFTs] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [activeTab, setActiveTab] = useState('owned');
  const [loading, setLoading] = useState(true);
  const [artistName, setArtistName] = useState('Collector');
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState('');
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    setIsEditingName(false);
    setNameError('');
    if (walletAddress) {
      setLoading(true);
      fetchData(walletAddress);
      fetchProfile(walletAddress);
    } else {
      setOwnedNFTs([]);
      setCreatedNFTs([]);
      setPurchases([]);
      setArtistName('Collector');
      setLoading(false);
    }
  }, [walletAddress]);

  const fetchProfile = async (address) => {
    try {
      const res = await fetch(`/api/profile?address=${address}`);
      const data = await res.json();
      setArtistName(data.artist_name || 'Collector');
      setEditedName(data.artist_name || 'Collector');
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const handleSaveName = async () => {
    setNameError('');
    if (!editedName.trim()) {
      setNameError('Artist name cannot be empty');
      return;
    }
    if (editedName.trim().length > 100) {
      setNameError('Artist name must be less than 100 characters');
      return;
    }

    setSavingName(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: walletAddress,
          artist_name: editedName.trim(),
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Failed to save artist name');
      }

      const data = await res.json();
      setArtistName(data.artist_name);
      setIsEditingName(false);
    } catch (err) {
      console.error('Error saving name:', err);
      setNameError(err.message);
    } finally {
      setSavingName(false);
    }
  };

  const fetchData = async (address) => {
    try {
      // Fetch owned NFTs
      const nftsRes = await fetch('/api/nfts');
      const allNFTs = await nftsRes.json();
      const safeNFTs = nftsRes.ok && Array.isArray(allNFTs) ? allNFTs : [];
      const normalizedAddress = address.toLowerCase();
      const owned = safeNFTs.filter(nft => nft.owner?.toLowerCase() === normalizedAddress);
      const created = safeNFTs.filter(nft => nft.creator?.toLowerCase() === normalizedAddress);
      setOwnedNFTs(owned);
      setCreatedNFTs(created);

      // Fetch purchases
      const purchasesRes = await fetch(`/api/purchases?buyer=${address}`);
      const purchasesData = await purchasesRes.json();
      setPurchases(purchasesRes.ok && Array.isArray(purchasesData) ? purchasesData : []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'owned', label: 'Owned NFTs', icon: Package, count: ownedNFTs.length },
    { id: 'created', label: 'Created', icon: TrendingUp, count: createdNFTs.length },
    { id: 'history', label: 'Purchase History', icon: ShoppingBag, count: purchases.length },
  ];

  if (!walletAddress) {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
          <Wallet className="w-16 h-16 text-[#e91e8c] mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-3">Connect Your Wallet</h2>
          <p className="text-gray-400 mb-6">
            Please connect your wallet to view your profile and purchased NFTs.
          </p>
          <Link
            to="/"
            className="btn-primary px-6 py-3 rounded-xl font-bold text-white inline-block"
          >
            Go to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        {/* Profile Header */}
        <div className="relative mb-12">
          {/* Banner */}
          <div className="h-48 rounded-2xl bg-gradient-to-r from-[#e91e8c] via-purple-600 to-[#e91e8c] opacity-30" />
          
          <div className="relative -mt-16 px-6 flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6">
            {/* Avatar */}
            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-[#e91e8c] to-purple-600 p-[3px] shadow-xl">
              <div className="w-full h-full rounded-2xl bg-[#141414] flex items-center justify-center">
                <Wallet className="w-12 h-12 text-[#e91e8c]" />
              </div>
            </div>

            {/* Info */}
            <div className="flex-1 pb-2">
              <div className="flex items-center space-x-3 mb-1">
                <h1 className="text-3xl font-bold text-white">{artistName}</h1>
                <button
                  onClick={() => {
                    setIsEditingName(true);
                    setEditedName(artistName);
                    setNameError('');
                  }}
                  className="p-2 rounded-lg hover:bg-[#e91e8c]/20 text-gray-400 hover:text-[#e91e8c] transition-colors"
                  title="Edit artist name"
                >
                  <Edit2 className="w-5 h-5" />
                </button>
              </div>
              <p className="text-gray-400 font-mono text-sm mt-1">{walletAddress}</p>
              <div className="flex items-center space-x-4 mt-3">
                <span className="px-3 py-1 rounded-full bg-[#e91e8c]/20 text-[#e91e8c] text-sm font-medium">
                  Joined {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="flex space-x-6 pb-2">
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{ownedNFTs.length}</p>
                <p className="text-sm text-gray-400">Owned</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{createdNFTs.length}</p>
                <p className="text-sm text-gray-400">Created</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-white">{purchases.length}</p>
                <p className="text-sm text-gray-400">Purchases</p>
              </div>
            </div>
          </div>
        </div>

        {/* Edit Name Modal */}
        {isEditingName && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-[#141414] rounded-2xl border border-[#1f1f1f] p-8 max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-white">Edit Artist Name</h3>
                <button
                  onClick={() => {
                    setIsEditingName(false);
                    setNameError('');
                  }}
                  className="p-1 hover:bg-[#1f1f1f] rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              
              <input
                type="text"
                value={editedName}
                onChange={(e) => {
                  setEditedName(e.target.value);
                  setNameError('');
                }}
                placeholder="Enter your artist name"
                maxLength="100"
                className="w-full px-4 py-3 rounded-xl bg-[#1f1f1f] border border-[#2d1b4e] text-white placeholder-gray-600 focus:outline-none focus:border-[#e91e8c] transition-colors mb-2"
                onKeyPress={(e) => e.key === 'Enter' && handleSaveName()}
              />
              
              <p className="text-xs text-gray-500 mb-4">{editedName.length}/100 characters</p>
              
              {nameError && (
                <p className="text-sm text-red-500 mb-4">{nameError}</p>
              )}

              <div className="flex space-x-3">
                <button
                  onClick={() => {
                    setIsEditingName(false);
                    setNameError('');
                  }}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#1f1f1f] text-white font-medium hover:bg-[#2d1b4e] transition-colors"
                  disabled={savingName}
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveName}
                  disabled={savingName}
                  className="flex-1 px-4 py-3 rounded-xl bg-[#e91e8c] text-white font-medium hover:bg-[#d41a7a] transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                >
                  {savingName ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex space-x-2 mb-8 overflow-x-auto pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'bg-[#e91e8c] text-white'
                  : 'bg-[#141414] text-gray-400 hover:text-white border border-[#1f1f1f]'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span>{tab.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === tab.id ? 'bg-white/20' : 'bg-[#1f1f1f]'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="aspect-square bg-[#141414] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : activeTab === 'owned' ? (
          <div>
            {ownedNFTs.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {ownedNFTs.map((nft) => (
                  <NFTCardForProfile key={nft.id} nft={nft} />
                ))}
              </div>
            ) : (
              <EmptyState message="You don't own any NFTs yet. Start exploring and collecting!" link="/explore" />
            )}
          </div>
        ) : activeTab === 'created' ? (
          <div>
            {createdNFTs.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {createdNFTs.map((nft) => (
                  <NFTCardForProfile key={nft.id} nft={nft} />
                ))}
              </div>
            ) : (
              <EmptyState message="You haven't created any NFTs yet." link="/create" />
            )}
          </div>
        ) : (
          <div>
            {purchases.length > 0 ? (
              <div className="space-y-4">
                {purchases.map((purchase, i) => (
                  <div key={i} className="flex items-center space-x-4 p-4 bg-[#141414] rounded-xl border border-[#1f1f1f] hover:border-[#e91e8c]/30 transition-all">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#2d1b4e]">
                      <img
                        src={purchase.nfts?.image || `https://picsum.photos/seed/${purchase.nft_id}/100/100`}
                        alt={purchase.nfts?.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-white">{purchase.nfts?.name || `NFT #${purchase.nft_id}`}</p>
                      <p className="text-sm text-gray-400">
                        Purchased on {new Date(purchase.purchased_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#e91e8c] font-bold">Ξ {purchase.price} ETH</p>
                      <Link to={`/nft/${purchase.nft_id}`} className="text-sm text-gray-400 hover:text-[#e91e8c] inline-flex items-center">
                        View <ExternalLink className="w-3 h-3 ml-1" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState message="No purchase history yet." link="/explore" />
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// NFT Card Component for Profile Page
const NFTCardForProfile = ({ nft }) => (
  <Link to={`/nft/${nft.id}`} className="block card-hover group">
    <div className="bg-[#141414] rounded-2xl overflow-hidden border border-[#1f1f1f] hover:border-[#e91e8c]/30">
      <div className="relative aspect-square overflow-hidden">
        <img
          src={nft.image || `https://picsum.photos/seed/${nft.id}/400/400`}
          alt={nft.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-3 right-3">
          <span className="px-2 py-1 rounded-full bg-[#e91e8c]/90 text-xs font-bold text-white">
            Ξ {nft.price} ETH
          </span>
        </div>
      </div>
      <div className="p-4">
        <h3 className="font-bold text-white truncate group-hover:text-[#e91e8c] transition-colors">
          {nft.name}
        </h3>
        <p className="text-sm text-gray-400 mt-1">{nft.category}</p>
      </div>
    </div>
  </Link>
);

const EmptyState = ({ message, link }) => (
  <div className="text-center py-16">
    <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
    <p className="text-gray-400 text-lg mb-4">{message}</p>
    <Link to={link} className="btn-primary px-6 py-3 rounded-xl font-bold text-white inline-block">
      Explore NFTs
    </Link>
  </div>
);

export default Profile;