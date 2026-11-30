import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import NFTCard from '../components/NFTCard';

const Home = () => {
  const [featuredNFTs, setFeaturedNFTs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    fetchNFTs();
    // Trigger animations after mount
    setTimeout(() => setVisible(true), 100);
  }, []);

  const fetchNFTs = async () => {
    try {
      const res = await fetch('/api/nfts');
      const data = await res.json();
      if (!res.ok || !Array.isArray(data)) {
        setFeaturedNFTs([]);
        return;
      }
      setFeaturedNFTs(data.slice(0, 8));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const [artists, setArtists] = useState([]);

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
            name: nft.creator_name || nft.creator,
            creator: nft.creator,
            nftCount: 0
          };
        }
        artistMap[nft.creator].nftCount++;
      });
      
      setArtists(Object.values(artistMap).sort((a, b) => b.nftCount - a.nftCount).slice(0, 4));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="pt-16">
      {/* Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#e91e8c]/20 rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#e91e8c]/10 rounded-full blur-[200px]" />
        </div>

        <div className={`relative z-10 text-center px-4 max-w-5xl mx-auto transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-4" style={{ transitionDelay: '100ms' }}>
            <span className="gradient-text">BLOCK BAZAAR</span>
          </h1>
          <p className={`text-3xl md:text-5xl lg:text-6xl font-bold text-white mb-2 transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '300ms' }}>
            Extraordinary
          </p>
          <p className={`text-4xl md:text-5xl lg:text-6xl font-bold gradient-text mb-8 transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '500ms' }}>
            NFT Art
          </p>
          
          <div className={`flex flex-col sm:flex-row items-center justify-center gap-4 transition-all duration-1000 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: '700ms' }}>
            <Link to="/explore" className="btn-primary px-8 py-4 rounded-xl text-lg font-bold text-white inline-flex items-center group">
              Start Exploring
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/create" className="px-8 py-4 rounded-xl text-lg font-bold text-white border-2 border-[#e91e8c] hover:bg-[#e91e8c]/10 transition-all inline-flex items-center">
              Create Art
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Artists */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold gradient-text mb-3">Featured Artists</h2>
            <p className="text-gray-400">Choose renowned ideas focused community of skilled digital artists</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {artists.map((artist, i) => (
              <Link key={i} to={`/artist/${encodeURIComponent(artist.creator)}`} className="text-center card-hover group block">
                <div className="relative w-24 h-24 mx-auto mb-4">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#e91e8c] to-purple-600 p-[2px]">
                    <div className="w-full h-full rounded-full bg-[#141414] flex items-center justify-center">
                      <span className="text-2xl font-bold gradient-text">
                        {(artist.name || 'A')[0]}
                      </span>
                    </div>
                  </div>
                  <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-3 py-1 bg-[#1f1f1f] rounded-full text-xs text-gray-300 border border-[#e91e8c]/30">
                    {artist.nftCount} Works
                  </div>
                </div>
                <p className="font-semibold text-white group-hover:text-[#e91e8c] transition-colors">
                  {artist.name}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Explore NFTs Section */}
      <section className="py-20 bg-gradient-to-b from-transparent via-[#e91e8c]/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-3">Explore NFTs</h2>
            <p className="text-gray-400">Discover unique digital items from talented creators</p>
            <p className="text-[#e91e8c] mt-2 font-medium">Artworks</p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="aspect-square bg-[#141414] rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredNFTs.map((nft) => (
                <NFTCard key={nft.id} nft={nft} />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/explore"
              className="btn-primary px-8 py-3 rounded-xl font-bold text-white inline-flex items-center group"
            >
              View All NFTs
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#1f1f1f] py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>© 2024 BlockBazaar NFT Marketplace. Built on <span className="text-purple-400">Polygon Network</span>.</p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
