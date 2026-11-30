import { useEffect, useState } from 'react';
import { User, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Artists = () => {
  const [artists, setArtists] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchArtists();
  }, []);

  const fetchArtists = async () => {
    try {
      const res = await fetch('/api/nfts');
      const nfts = await res.json();
      if (!res.ok || !Array.isArray(nfts)) {
        setArtists([]);
        return;
      }
      
      // Group by creator
      const artistMap = {};
      nfts.forEach(nft => {
        if (!artistMap[nft.creator]) {
          artistMap[nft.creator] = {
            address: nft.creator,
            name: nft.creator_name || nft.creator,
            nftCount: 0,
            avatar: null
          };
        }
        artistMap[nft.creator].nftCount++;
      });
      
      setArtists(Object.values(artistMap).sort((a, b) => b.nftCount - a.nftCount));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Featured Artists</h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Discover talented creators building the future of digital art
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="p-6 bg-[#141414] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {artists.map((artist, i) => (
              <Link key={i} to={`/artist/${encodeURIComponent(artist.address)}`} className="block card-hover group">
                <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f] hover:border-[#e91e8c]/30 text-center">
                  {/* Avatar */}
                  <div className="relative w-24 h-24 mx-auto mb-4">
                    <div className="w-full h-full rounded-full bg-gradient-to-br from-[#e91e8c] to-purple-600 p-[2px]">
                      <div className="w-full h-full rounded-full bg-[#141414] flex items-center justify-center">
                        <User className="w-10 h-10 text-[#e91e8c]" />
                      </div>
                    </div>
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#e91e8c] rounded-full text-xs font-bold text-white">
                      #{i + 1}
                    </div>
                  </div>

                  {/* Name */}
                  <h3 className="text-lg font-bold text-white group-hover:text-[#e91e8c] transition-colors mb-1">
                    {artist.name}
                  </h3>
                  <p className="text-sm text-gray-500 font-mono mb-4 truncate">
                    {artist.address}
                  </p>

                  {/* Stats */}
                  <div className="grid grid-cols-1 gap-3 pt-4 border-t border-[#1f1f1f]">
                    <div className="text-center">
                      <p className="text-xl font-bold text-[#e91e8c]">{artist.nftCount}</p>
                      <p className="text-xs text-gray-400">Items</p>
                    </div>
                  </div>

                  {/* View Works Button */}
                  <button className="mt-4 w-full py-2 rounded-lg bg-[#1f1f1f] text-gray-300 group-hover:bg-[#e91e8c] group-hover:text-white transition-all text-sm font-medium flex items-center justify-center space-x-1">
                    <span>View Works</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Artists;