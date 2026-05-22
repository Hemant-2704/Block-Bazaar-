import { Link } from 'react-router-dom';
import { Cloud, Hexagon } from 'lucide-react';

const NFTCard = ({ nft }) => {
  const isIPFS = nft.ipfs_metadata_cid || nft.token_uri?.startsWith('ipfs://');
  return (
    <Link to={`/nft/${nft.id}`} className="block card-hover group">
      <div className="bg-[#141414] rounded-2xl overflow-hidden border border-[#1f1f1f] hover:border-[#8247E5]/30">
        <div className="relative aspect-square overflow-hidden">
          <img src={nft.image || `https://picsum.photos/seed/${nft.id}/400/400`} alt={nft.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between">
            <span className={`px-2 py-1 rounded-full backdrop-blur-md text-xs font-bold text-white flex items-center space-x-1 ${isIPFS ? 'bg-blue-500/90' : 'bg-purple-600/90'}`}>
              {isIPFS ? <><Cloud className="w-3 h-3" /><span>IPFS</span></> : <><Hexagon className="w-3 h-3" /><span>Polygon</span></>}
            </span>
            <span className="px-2 py-1 rounded-full bg-[#e91e8c]/90 backdrop-blur-md text-xs font-bold text-white">⬡ {nft.price} MATIC</span>
          </div>
        </div>
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-bold text-white truncate group-hover:text-[#e91e8c] transition-colors">{nft.name}</h3>
            <span className="shrink-0 px-1.5 py-0.5 rounded bg-purple-500/20 text-purple-400 text-[10px] font-bold flex items-center"><Hexagon className="w-2.5 h-2.5 mr-0.5" /> POL</span>
          </div>
          <p className="text-sm text-gray-400 mt-1 truncate">{nft.description}</p>
          <div className="mt-3 pt-3 border-t border-[#1f1f1f] flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500">Price</p>
              <p className="text-purple-400 font-bold flex items-center"><span className="mr-1">⬡</span> {nft.price} MATIC</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-500">Creator</p>
              <p className="text-sm text-gray-300">{nft.creator_name}</p>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default NFTCard;