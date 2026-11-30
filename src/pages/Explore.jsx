import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import NFTCard from '../components/NFTCard';

const Explore = () => {
  const [nfts, setNfts] = useState([]);
  const [filteredNFTs, setFilteredNFTs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', 'Art', 'Music', 'Photography', 'Gaming', 'Virtual Worlds', 'Sports', 'Collectibles'];

  useEffect(() => {
    fetchNFTs();
  }, []);

  useEffect(() => {
    filterAndSortNFTs();
  }, [nfts, searchTerm, selectedCategory, sortBy]);

  const fetchNFTs = async () => {
    try {
      const res = await fetch('/api/nfts');
      const data = await res.json();
      setNfts(res.ok && Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setNfts([]);
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortNFTs = () => {
    let result = [...nfts];

    // Filter by search
    if (searchTerm) {
      result = result.filter(nft => 
        (nft.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (nft.description || '').toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by category
    if (selectedCategory !== 'All') {
      result = result.filter(nft => nft.category === selectedCategory);
    }

    // Sort
    switch (sortBy) {
      case 'price_low':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price_high':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
      default:
        result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    }

    setFilteredNFTs(result);
  };

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Explore NFTs</h1>
          <p className="text-gray-400 max-w-2xl mx-auto">
            Discover, collect, and sell extraordinary NFTs from the world's best creators
          </p>
        </div>

        {/* Search & Filters */}
        <div className="mb-8 space-y-4">
          {/* Search Bar */}
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search NFTs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-[#141414] border border-[#1f1f1f] rounded-xl text-white placeholder-gray-500 focus:border-[#e91e8c] focus:outline-none focus:ring-1 focus:ring-[#e91e8c]/50 transition-all"
            />
          </div>

          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-[#e91e8c] text-white'
                    : 'bg-[#141414] text-gray-400 hover:text-white hover:border-[#e91e8c]/50 border border-[#1f1f1f]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Sort */}
          <div className="flex justify-end">
            <div className="flex items-center space-x-2 text-sm text-gray-400">
              <SlidersHorizontal className="w-4 h-4" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-[#141414] border border-[#1f1f1f] rounded-lg px-3 py-2 text-white focus:border-[#e91e8c] focus:outline-none"
              >
                <option value="newest">Newest First</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Results Count */}
        <p className="text-gray-400 mb-6">
          Showing <span className="text-[#e91e8c] font-semibold">{filteredNFTs.length}</span> results
        </p>

        {/* NFT Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="aspect-square bg-[#141414] rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : filteredNFTs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredNFTs.map((nft) => (
              <NFTCard key={nft.id} nft={nft} />
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <p className="text-gray-400 text-lg">No NFTs found matching your criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Explore;
