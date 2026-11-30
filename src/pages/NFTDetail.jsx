import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Clock,
  Tag,
  User,
  ArrowLeft,
  ShoppingCart,
  ExternalLink,
  CheckCircle,
  Loader2,
  Cloud,
  Database,
  Shield,
  Copy,
  FileJson,
  Hexagon,
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import { useWallet } from '../context/useWallet';
import { useMarketplace } from '../hooks/useMarketplace';

const NFTDetail = () => {
  const { id } = useParams();
  const { walletConnected, walletAddress } = useWallet();
  const { buyNFT, transactionPending, transactionHash, error: txError } = useMarketplace();
  
  const [nft, setNft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [bought, setBought] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [error, setError] = useState(null);
  const [showErrorAlert, setShowErrorAlert] = useState(false);

  useEffect(() => {
    fetchNFT();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchNFT = async () => {
    try {
      const res = await fetch(`/api/nft-detail?id=${id}`);
      const data = await res.json();
      if (!res.ok || data?.error) {
        setNft(null);
        return;
      }
      setNft(data);
    } catch (err) {
      console.error(err);
      setNft(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, field) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleBuy = async () => {
    if (!walletConnected) {
      setError('Please connect your wallet first!');
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 5000);
      return;
    }

    if (walletAddress?.toLowerCase() === nft.owner?.toLowerCase()) {
      setError("You already own this NFT!");
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 5000);
      return;
    }

    setBuying(true);
    setError(null);

    try {
      console.log('Initiating NFT purchase:', {
        nftId: nft.id,
        price: nft.price,
        listingId: nft.listing_id || nft.id,
      });

      // Execute the actual smart contract transaction
      const result = await buyNFT(
        nft.listing_id || nft.id, // Use listing_id if available
        nft.price.toString()
      );

      console.log('Purchase successful:', result);

      // Record purchase in database for tracking
      try {
        await fetch('/api/purchases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nft_id: nft.id,
            buyer: walletAddress,
            seller: nft.creator,
            price: nft.price,
            tx_hash: result.hash,
            block_number: result.blockNumber,
          }),
        });

        await fetch('/api/activities', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'purchase',
            nft_id: nft.id,
            from_user: walletAddress,
            to_user: nft.creator,
            price: nft.price,
            tx_hash: result.hash,
            details: `Purchased ${nft.name}`,
          }),
        });
      } catch (dbErr) {
        console.warn('Database record failed, but transaction succeeded:', dbErr);
      }

      setBought(true);
      setTimeout(() => window.location.reload(), 3000);
    } catch (err) {
      console.error('Purchase error:', err);
      const errorMessage = err?.reason || err?.message || txError || 'Purchase failed. Please try again.';
      setError(errorMessage);
      setShowErrorAlert(true);
      setTimeout(() => setShowErrorAlert(false), 8000);
    } finally {
      setBuying(false);
    }
  };

  const isOwner = () => Boolean(walletAddress && nft?.owner && walletAddress.toLowerCase() === nft.owner.toLowerCase());
  const isIPFS = nft?.ipfs_metadata_cid || nft?.token_uri?.startsWith('ipfs://');

  if (loading) {
    return (<div className="pt-24 pb-16 min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-[#e91e8c]/30 border-t-[#e91e8c] rounded-full animate-spin" /></div>);
  }
  if (!nft) {
    return (<div className="pt-24 pb-16 min-h-screen flex items-center justify-center text-center"><h2 className="text-2xl font-bold text-white mb-4">NFT Not Found</h2><Link to="/explore" className="btn-primary px-6 py-3 rounded-xl text-white inline-block">Back to Explore</Link></div>);
  }

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-7xl mx-auto px-4">
        <Link to="/explore" className="inline-flex items-center space-x-2 text-gray-400 hover:text-[#e91e8c] transition-colors mb-8"><ArrowLeft className="w-5 h-5" /><span>Back to Explore</span></Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Image */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gradient-to-br from-[#2d1b4e] to-[#1a1035] border border-[#1f1f1f]">
              <img src={nft.image || `https://picsum.photos/seed/${nft.id}/800/800`} alt={nft.name} className="w-full h-full object-cover" />
              <div className="absolute top-4 left-4">
                {isIPFS ? (
                  <span className="px-3 py-1.5 rounded-lg bg-blue-500/90 backdrop-blur-md text-xs font-bold text-white flex items-center space-x-1.5"><Cloud className="w-3.5 h-3.5" /><span>IPFS Stored</span></span>
                ) : (
                  <span className="px-3 py-1.5 rounded-lg bg-purple-600/90 backdrop-blur-md text-xs font-bold text-white flex items-center space-x-1.5"><Hexagon className="w-3.5 h-3.5" /><span>Polygon</span></span>
                )}
              </div>
            </div>
            <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]"><h3 className="font-bold text-white mb-3">Description</h3><p className="text-gray-400 leading-relaxed">{nft.description}</p></div>
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <div className="flex items-center space-x-3 mb-3">
                <span className="px-3 py-1 rounded-full bg-[#e91e8c]/20 text-[#e91e8c] text-sm font-medium">{nft.category}</span>
                {isIPFS && <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 text-sm font-medium flex items-center"><Cloud className="w-3 h-3 mr-1" /> IPFS</span>}
                <span className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-sm font-medium flex items-center"><Hexagon className="w-3 h-3 mr-1" /> Polygon</span>
                {isOwner() && <span className="px-3 py-1 rounded-full bg-green-500/20 text-green-400 text-sm font-medium">Owned by you</span>}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-white">{nft.name}</h1>
            </div>

            {/* Error Alert */}
            {showErrorAlert && error && (
              <div className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-start space-x-3">
                <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-400">Transaction Failed</p>
                  <p className="text-xs text-red-300 mt-1">{error}</p>
                </div>
              </div>
            )}

            {/* Transaction Status */}
            {(transactionPending || transactionHash) && (
              <div className={`p-4 rounded-xl flex items-start space-x-3 ${transactionPending ? 'bg-blue-500/20 border border-blue-500/30' : 'bg-green-500/20 border border-green-500/30'}`}>
                {transactionPending ? (
                  <>
                    <Loader2 className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5 animate-spin" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-blue-400">Transaction Pending</p>
                      <p className="text-xs text-blue-300 mt-1 font-mono break-all">{transactionHash}</p>
                      <p className="text-xs text-blue-300 mt-2">Waiting for confirmation from MetaMask...</p>
                    </div>
                  </>
                ) : (
                  <>
                    <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-green-400">Transaction Confirmed</p>
                      <p className="text-xs text-green-300 mt-1 font-mono break-all">{transactionHash}</p>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Price Card */}
            <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm text-gray-400">Current Price</p>
                  <p className="text-3xl md:text-4xl font-black gradient-text mt-1">
                    <span className="text-2xl mr-1">⬡</span> {nft.price} MATIC
                  </p>
                </div>
                <div className="text-right text-sm text-gray-400">
                  <p>≈ ${(nft.price * 0.85).toLocaleString()}</p>
                  <p className="text-xs text-purple-400 mt-0.5">via Polygon</p>
                </div>
              </div>
              {bought ? (
                <button disabled className="w-full py-4 rounded-xl bg-green-500 text-white font-bold flex items-center justify-center space-x-2"><CheckCircle className="w-5 h-5" /><span>Purchase Successful!</span></button>
              ) : (
                <button 
                  onClick={handleBuy} 
                  disabled={buying || transactionPending || isOwner() || !walletConnected} 
                  className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 transition-all ${
                    isOwner() 
                      ? 'bg-gray-700 text-gray-400 cursor-not-allowed' 
                      : !walletConnected
                      ? 'bg-yellow-600 text-yellow-100 hover:bg-yellow-700'
                      : buying || transactionPending
                      ? 'bg-[#e91e8c]/50 cursor-wait' 
                      : 'btn-primary text-white'
                  }`}
                >
                  {!walletConnected ? (
                    <><AlertCircle className="w-5 h-5" /><span>Connect Wallet to Buy</span></>
                  ) : buying || transactionPending ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /><span>Processing Transaction...</span></>
                  ) : isOwner() ? (
                    "You Own This NFT"
                  ) : (
                    <><ShoppingCart className="w-5 h-5" /><span>Buy Now</span></>
                  )}
                </button>
              )}
              <div className="text-xs text-gray-500 text-center mt-3 space-y-1">
                <p>🔗 Polygon Mainnet • ⬡ MATIC Payment</p>
                <p>💰 Gas fee &lt; $0.01</p>
                {walletConnected && <p>✓ Wallet Connected: {walletAddress?.slice(0, 6)}...{walletAddress?.slice(-4)}</p>}
              </div>
            </div>

            {/* Creator */}
            <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
              <h3 className="font-bold text-white mb-4">Creator</h3>
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8247E5] to-[#2D1B69] p-[2px]">
                  <div className="w-full h-full rounded-full bg-[#141414] flex items-center justify-center"><User className="w-5 h-5 text-[#8247E5]" /></div>
                </div>
                <div className="flex-1"><p className="font-semibold text-white">{nft.creator_name}</p><p className="text-sm text-gray-500 font-mono">{nft.creator}</p></div>
              </div>
            </div>

            {/* Details */}
            <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
              <h3 className="font-bold text-white mb-4 flex items-center"><Hexagon className="w-5 h-5 text-purple-400 mr-2" />Polygon Blockchain Details</h3>
              <div className="space-y-3">
                <DetailRow icon={Tag} label="Token ID" value={nft.token_id} mono />
                <DetailRow icon={Clock} label="Created" value={new Date(nft.created_at).toLocaleDateString()} />
                <DetailRow icon={User} label="Owner" value={nft.owner} mono />
                <DetailRow icon={Tag} label="Category" value={nft.category} />
                <DetailRow icon={ExternalLink} label="Network" value="Polygon (ERC-721)" />
                <DetailRow icon={ExternalLink} label="Chain ID" value="137 (Mainnet)" mono />
                {isIPFS && (
                  <><div className="border-t border-[#1f1f1f] pt-3 mt-3">
                    <p className="text-xs text-blue-400 font-bold uppercase tracking-wider mb-3">IPFS Storage (Pinata)</p>
                    {nft.ipfs_image_cid && (<div className="mb-3"><div className="flex items-center justify-between mb-1"><span className="text-xs text-gray-400 flex items-center"><Cloud className="w-3 h-3 mr-1"/> Image CID</span><button onClick={() => copyToClipboard(nft.ipfs_image_cid, 'img')} className="text-xs text-gray-500 hover:text-blue-400">{copiedField==='img'?<CheckCircle className="w-3 h-3 text-green-400"/>:<Copy className="w-3 h-3"/>}</button></div><p className="text-xs text-white font-mono bg-[#0d0d0d] p-2 rounded-lg break-all">{nft.ipfs_image_cid}</p></div>)}
                    {nft.ipfs_metadata_cid && (<div className="mb-3"><div className="flex items-center justify-between mb-1"><span className="text-xs text-gray-400 flex items-center"><FileJson className="w-3 h-3 mr-1"/> Metadata CID</span><button onClick={() => copyToClipboard(nft.ipfs_metadata_cid,'meta')} className="text-xs text-gray-500 hover:text-blue-400">{copiedField==='meta'?<CheckCircle className="w-3 h-3 text-green-400"/>:<Copy className="w-3 h-3"/>}</button></div><p className="text-xs text-white font-mono bg-[#0d0d0d] p-2 rounded-lg break-all">{nft.ipfs_metadata_cid}</p></div>)}
                    {nft.token_uri && (<div><div className="flex items-center justify-between mb-1"><span className="text-xs text-gray-400 flex items-center"><Database className="w-3 h-3 mr-1"/> Token URI</span><button onClick={() => copyToClipboard(nft.token_uri,'uri')} className="text-xs text-gray-500 hover:text-blue-400">{copiedField==='uri'?<CheckCircle className="w-3 h-3 text-green-400"/>:<Copy className="w-3 h-3"/>}</button></div><p className="text-xs text-[#e91e8c] font-mono bg-[#0d0d0d] p-2 rounded-lg break-all">{nft.token_uri}</p></div>)}
                  </div></>
                )}
              </div>
            </div>

            {/* Activity */}
            <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
              <h3 className="font-bold text-white mb-4">Activity</h3>
              <div className="space-y-3">
                <ActivityItem type="Minted" user={nft.creator_name} time="Recently" />
                <ActivityItem type="Listed" user={nft.creator_name} time="Recently" />
                {isIPFS && <ActivityItem type="IPFS Pinned" user="Pinata" time="Recently" />}
                <ActivityItem type="On Polygon" user="Chain" time="Recently" isPurple={true} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const DetailRow = ({ icon: Icon, label, value, mono }) => (
  <div className="flex items-center justify-between py-2 border-b border-[#1f1f1f] last:border-0">
    <div className="flex items-center space-x-2 text-gray-400"><Icon className="w-4 h-4" /><span className="text-sm">{label}</span></div>
    <span className={`text-sm ${mono?'font-mono':''} text-white truncate max-w-[200px]`}>{value}</span>
  </div>
);

const ActivityItem = ({ type, user, time, isPurple }) => (
  <div className="flex items-center justify-between py-2">
    <div className="flex items-center space-x-3">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isPurple ? 'bg-purple-500/20' : type.includes('IPFS') ? 'bg-blue-500/20' : 'bg-[#e91e8c]/20'}`}>
        <span className={`text-xs font-bold ${isPurple ? 'text-purple-400' : type.includes('IPFS') ? 'text-blue-400' : 'text-[#e91e8c]'}`}>{type[0]}</span>
      </div>
      <div>
        <p className="text-sm text-white">
          <span className={`${isPurple ? 'text-purple-400' : type.includes('IPFS') ? 'text-blue-400' : 'text-[#e91e8c]'} font-medium`}>{type}</span>{' '}
          {!type.includes('Pinned') && !type.includes('Polygon') && <>by <span className="hover:text-[#e91e8c] cursor-pointer">{user}</span></>}
          {(type.includes('Pinned') || type.includes('Polygon')) && <span className={`${type.includes('Polygon') ? 'hover:text-purple-400' : 'hover:text-blue-400'} cursor-pointer`}>{user}</span>}
        </p>
      </div>
    </div>
    <span className="text-xs text-gray-500">{time}</span>
  </div>
);

export default NFTDetail;