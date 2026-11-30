import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Package,
  TrendingUp,
  ExternalLink,
  CheckCircle
} from 'lucide-react';
import NFTCard from '../components/NFTCard';

const ArtistDetail = () => {
  const { creator } = useParams();
  const [artistNFTs, setArtistNFTs] = useState([]);
  const [artistInfo, setArtistInfo] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (creator) {
      fetchArtistData();
      window.scrollTo(0, 0);
    }
  }, [creator]);

  const fetchArtistData = async () => {
    try {
      const res = await fetch('/api/nfts');
      const allNFTs = await res.json();
      if (!res.ok || !Array.isArray(allNFTs)) {
        setArtistNFTs([]);
        return;
      }
      
      const normalizedCreator = creator.toLowerCase();
      const artistWorks = allNFTs.filter(nft => nft.creator?.toLowerCase() === normalizedCreator);
      setArtistNFTs(artistWorks);
      
      if (artistWorks.length > 0) {
        setArtistInfo({
          name: artistWorks[0].creator_name || creator,
          address: creator,
          nftCount: artistWorks.length,
          categories: [...new Set(artistWorks.map(nft => nft.category))],
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#e91e8c]/30 border-t-[#e91e8c] rounded-full animate-spin" />
      </div>
    );
  }

  if (!artistInfo) {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
          <User className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-white mb-3">Artist Not Found</h2>
          <p className="text-gray-400 mb-6">This artist doesn't exist or has no NFTs.</p>
          <Link to="/artists" className="btn-primary px-6 py-3 rounded-xl text-white inline-block">
            Browse All Artists
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        <Link
          to="/"
          className="inline-flex items-center space-x-2 text-gray-400 hover:text-[#e91e8c] transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Home</span>
        </Link>

        <div className="relative mb-12">
          <div className="h-48 md:h-64 rounded-2xl bg-gradient-to-r from-[#e91e8c] via-purple-600 to-[#e91e8c] opacity-30" />
          
          <div className="relative -mt-20 px-6 flex flex-col md:flex-row items-start md:items-end space-y-4 md:space-y-0 md:space-x-6">
            <div className="w-32 h-32 md:w-40 md:h-40 rounded-2xl bg-gradient-to-br from-[#e91e8c] to-purple-600 p-[3px] shadow-xl animate-pulse-glow">
              <div className="w-full h-full rounded-2xl bg-[#141414] flex items-center justify-center">
                <span className="text-5xl md:text-6xl font-black gradient-text">
                  {(artistInfo.name || 'A')[0]}
                </span>
              </div>
            </div>

            <div className="flex-1 pb-2">
              <div className="flex items-center space-x-3 mb-1">
                <h1 className="text-3xl md:text-4xl font-bold text-white">{artistInfo.name}</h1>
                <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-medium flex items-center">
                  <CheckCircle className="w-3 h-3 mr-1" /> Verified Artist
                </span>
              </div>
              <p className="text-gray-400 font-mono text-sm mt-1">{artistInfo.address}</p>
              
              <div className="flex flex-wrap gap-2 mt-3">
                {artistInfo.categories.map((cat) => (
                  <span key={cat} className="px-3 py-1 rounded-full bg-[#e91e8c]/10 text-[#e91e8c] text-xs font-medium border border-[#e91e8c]/20">
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex space-x-6 pb-2">
              <div className="text-center">
                <p className="text-2xl md:text-3xl font-bold text-white">{artistInfo.nftCount}</p>
                <p className="text-sm text-gray-400">Creations</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mb-12">
        </div>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-3">
            <Package className="w-6 h-6 text-[#e91e8c]" />
            <h2 className="text-2xl md:text-3xl font-bold text-white">
              All Creations by <span className="gradient-text">{artistInfo.name}</span>
            </h2>
          </div>
          <span className="text-sm text-gray-400">
            Showing <span className="text-[#e91e8c] font-semibold">{artistNFTs.length}</span> artworks
          </span>
        </div>

        {artistNFTs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artistNFTs.map((nft) => (
              <NFTCard key={nft.id} nft={nft} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">This artist hasn't published any NFTs yet.</p>
            <Link to="/explore" className="btn-primary px-6 py-3 rounded-xl font-bold text-white inline-block mt-4">
              Explore Other NFTs
            </Link>
          </div>
        )}

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
            <h3 className="font-bold text-white mb-3 flex items-center">
              <User className="w-5 h-5 text-[#e91e8c] mr-2" />
              About {artistInfo.name}
            </h3>
            <p className="text-gray-400 leading-relaxed">
              {artistInfo.name} is a talented digital artist creating unique NFT artwork in the 
              {artistInfo.categories.join(', ')} categories. With over {artistInfo.nftCount} creations, 
              they are one of the most active creators on BlockBazaar. Each piece is carefully crafted 
              with attention to detail and artistic vision.
            </p>
            <div className="mt-4 pt-4 border-t border-[#1f1f1f]">
              <div className="flex items-center space-x-6 text-sm text-gray-400">
                <span className="flex items-center"><TrendingUp className="w-4 h-4 mr-1 text-green-400" /> Active Creator</span>
                <span>Joined {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</span>
              </div>
            </div>
          </div>

          <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
            <h3 className="font-bold text-white mb-4">Quick Stats</h3>
            <div className="space-y-4">
              <StatRow label="Total Items" value={artistInfo.nftCount.toString()} icon={Package} />
              <StatRow label="Categories" value={artistInfo.categories.length.toString()} icon={User} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatRow = ({ label, value, icon: Icon, highlight }) => (
  <div className="flex items-center justify-between py-2 border-b border-[#1f1f1f] last:border-0">
    <div className="flex items-center space-x-2 text-gray-400">
      <Icon className="w-4 h-4" />
      <span className="text-sm">{label}</span>
    </div>
    <span className={`text-sm font-semibold ${highlight ? 'text-[#e91e8c]' : 'text-white'}`}>
      {value}
    </span>
  </div>
);

export default ArtistDetail;
