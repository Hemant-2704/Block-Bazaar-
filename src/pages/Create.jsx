import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, Sparkles, CheckCircle, Cloud, Hexagon, Loader2, Database } from 'lucide-react';
import { useWallet } from '../context/useWallet';

const Create = () => {
  const navigate = useNavigate();
  const { walletAddress } = useWallet();
  const [formData, setFormData] = useState({ name: '', description: '', price: '', category: 'Art', image: '' });
  const [imagePreview, setImagePreview] = useState('');
  const [minting, setMinting] = useState(false);
  const [minted, setMinted] = useState(false);
  const [ipfsStatus, setIpfsStatus] = useState(null);
  const [ipfsResult, setIpfsResult] = useState(null);
  const [artistName, setArtistName] = useState('');
  const categories = ['Art', 'Music', 'Photography', 'Gaming', 'Virtual Worlds', 'Sports', 'Collectibles'];

  useEffect(() => {
    const fetchArtistName = async () => {
      if (walletAddress) {
        try {
          const res = await fetch(`/api/profile?address=${walletAddress}`);
          const data = await res.json();
          setArtistName(data.artist_name || walletAddress.slice(0, 8) + '...' + walletAddress.slice(-4));
        } catch (err) {
          console.error('Error fetching artist name:', err);
          setArtistName(walletAddress.slice(0, 8) + '...' + walletAddress.slice(-4));
        }
      } else {
        setArtistName('');
      }
    };
    fetchArtistName();
  }, [walletAddress]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setImagePreview(reader.result); setFormData({ ...formData, image: reader.result }); };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!walletAddress) { alert('Please connect your wallet first!'); navigate('/'); return; }
    if (!formData.image) { alert('Please upload an image!'); return; }
    setMinting(true); setIpfsStatus('uploading-to-ipfs');
    try {
      const fallbackArtist = `${walletAddress.slice(0, 8)}...${walletAddress.slice(-4)}`;
      const res = await fetch('/api/ipfs-upload', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mint-nft', ...formData, creator: walletAddress, creator_name: artistName || fallbackArtist, imageData: formData.image }),
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.error || 'Minting failed');
      setIpfsStatus('complete'); setIpfsResult(result.ipfs); setMinted(true);
      setTimeout(() => navigate('/explore'), 3000);
    } catch (err) { console.error(err); setIpfsStatus('error'); alert(`Minting failed: ${err.message}. Please try again.`); }
    finally { setMinting(false); }
  };

  if (minted && ipfsResult) {
    return (
      <div className="pt-24 pb-16 min-h-screen flex items-center justify-center">
        <div className="text-center max-w-lg mx-auto p-8 bg-[#141414] rounded-2xl border border-green-500/30 animate-pulse-glow">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500 to-[#8247E5] flex items-center justify-center mx-auto mb-6"><CheckCircle className="w-10 h-10 text-white" /></div>
          <h2 className="text-3xl font-bold text-white mb-3">NFT Minted Successfully!</h2>
          <p className="text-gray-400 mb-6">Your NFT has been deployed on <span className="text-purple-400 font-semibold">Polygon Network</span> & stored on IPFS</p>
          <div className="bg-[#0d0d0d] rounded-xl p-4 text-left space-y-3 border border-[#1f1f1f]">
            <p className="text-xs text-purple-400 font-bold uppercase tracking-wider">Deployment Details</p>
            <div className="flex items-start space-x-2"><Cloud className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-xs text-gray-500">Image CID</p><p className="text-sm text-white font-mono break-all">{ipfsResult.imageCid}</p></div></div>
            <div className="flex items-start space-x-2"><Database className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-xs text-gray-500">Metadata CID</p><p className="text-sm text-white font-mono break-all">{ipfsResult.metadataCid}</p></div></div>
            <div className="flex items-start space-x-2"><Hexagon className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-xs text-gray-500">Network</p><p className="text-sm text-purple-400 font-semibold">Polygon Mainnet (Chain 137)</p></div></div>
          </div>
          <p className="text-gray-500 text-sm mt-6">Redirecting to marketplace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-3xl mx-auto px-4">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-purple-500/20 mb-4 relative">
            <Sparkles className="w-8 h-8 text-purple-400" />
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center"><Cloud className="w-3 h-3 text-white" /></span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Create New NFT</h1>
          <p className="text-gray-400 max-w-xl mx-auto">Upload your artwork and mint it as an NFT on <span className="text-purple-400 font-semibold">Polygon Network</span>. Your art will be stored permanently on <span className="text-blue-400 font-semibold">IPFS</span>.</p>
        </div>

        {ipfsStatus && (
          <div className={`mb-6 p-4 rounded-xl border flex items-center space-x-3 ${ipfsStatus==='uploading-to-ipfs'?'bg-blue-500/10 border-blue-500/30':ipfsStatus==='complete'?'bg-green-500/10 border-green-500/30':'bg-red-500/10 border-red-500/30'}`}>
            {ipfsStatus==='uploading-to-ipfs' && <><Loader2 className="w-5 h-5 text-blue-400 animate-spin" /><span className="text-blue-300 text-sm font-medium">Uploading to IPFS via Pinata...</span></>}
            {ipfsStatus==='error' && <><X className="w-5 h-5 text-red-400" /><span className="text-red-300 text-sm font-medium">Upload failed. Retrying...</span></>}
          </div>)}

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Upload File <span className="text-[#e91e8c]">*</span> <span className="ml-2 text-xs text-blue-400 font-normal">(Stored on IPFS)</span></label>
            <div className="relative">
              {imagePreview ? (
                <div className="relative aspect-video rounded-2xl overflow-hidden border-2 border-[#e91e8c]/30">
                  <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                  <button type="button" onClick={() => { setImagePreview(''); setFormData({...formData, image:''}); }} className="absolute top-3 right-3 p-2 bg-black/70 rounded-full text-white hover:bg-red-500 transition-colors"><X className="w-4 h-4" /></button>
                  <div className="absolute bottom-3 left-3 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-500/90 backdrop-blur-md"><Cloud className="w-3.5 h-3.5 text-white" /><span className="text-xs font-bold text-white">IPFS</span><span className="ml-1.5 px-1.5 py-0.5 rounded bg-purple-500/80 text-[10px] font-bold">POLYGON</span></div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center aspect-video rounded-2xl border-2 border-dashed border-[#1f1f1f] hover:border-purple-500/50 bg-[#141414] cursor-pointer transition-all group">
                  <div className="relative"><Upload className="w-12 h-12 text-gray-500 group-hover:text-purple-400 transition-colors mb-3" /><Cloud className="w-5 h-5 text-blue-400 absolute -top-1 -right-3" /></div>
                  <p className="text-gray-400 group-hover:text-white transition-colors"><span className="text-blue-400 font-semibold">Click to upload</span> or drag and drop</p>
                  <p className="text-sm text-gray-500 mt-1">PNG, JPG, GIF up to 10MB • IPFS • Polygon</p>
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Name <span className="text-[#e91e8c]">*</span></label>
            <input type="text" required placeholder="Enter NFT name" value={formData.name} onChange={(e)=>setFormData({...formData,name:e.target.value})} className="w-full px-4 py-3 bg-[#141414] border border-[#1f1f1f] rounded-xl text-white placeholder-gray-500 focus:border-[#e91e8c] focus:outline-none focus:ring-1 focus:ring-[#e91e8c]/50 transition-all" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description <span className="text-[#e91e8c]">*</span></label>
            <textarea required rows={4} placeholder="Describe your NFT..." value={formData.description} onChange={(e)=>setFormData({...formData,description:e.target.value})} className="w-full px-4 py-3 bg-[#141414] border border-[#1f1f1f] rounded-xl text-white placeholder-gray-500 focus:border-[#e91e8c] focus:outline-none focus:ring-1 focus:ring-[#e91e8c]/50 transition-all resize-none" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Price (MATIC) <span className="text-[#e91e8c]">*</span></label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400 font-bold text-lg">⬡</span>
                <input type="number" step="0.01" required min="0.01" placeholder="0.00" value={formData.price} onChange={(e)=>setFormData({...formData,price:e.target.value})} className="w-full pl-10 pr-4 py-3 bg-[#141414] border border-[#1f1f1f] rounded-xl text-white placeholder-gray-500 focus:border-[#e91e8c] focus:outline-none focus:ring-1 focus:ring-[#e91e8c]/50 transition-all" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Category <span className="text-[#e91e8c]">*</span></label>
              <select value={formData.category} onChange={(e)=>setFormData({...formData,category:e.target.value})} className="w-full px-4 py-3 bg-[#141414] border border-[#1f1f1f] rounded-xl text-white focus:border-[#e91e8c] focus:outline-none focus:ring-1 focus:ring-[#e91e8c]/50 transition-all">
                {categories.map((cat)=><option key={cat} value={cat}>{cat}</option>)}
              </select>
            </div>
          </div>

          <button type="submit" disabled={minting} className="w-full btn-primary py-4 rounded-xl font-bold text-lg text-white flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {minting ? <><Loader2 className="w-5 h-5 animate-spin" /><span>Minting on Polygon...</span></> : <><Sparkles className="w-5 h-5" /><span>Create NFT on Polygon</span></>}
          </button>

          <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
            <span className="flex items-center"><Cloud className="w-3.5 h-3.5 mr-1 text-blue-400" /> IPFS</span>
            <span className="flex items-center"><Hexagon className="w-3.5 h-3.5 mr-1 text-purple-400" /> Polygon</span>
            <span className="flex items-center"><Database className="w-3.5 h-3.5 mr-1 text-gray-400" /> Pinata CDN</span>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Create;