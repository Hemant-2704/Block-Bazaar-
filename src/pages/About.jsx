import { Link } from 'react-router-dom';
import {
  Heart,
  Hexagon,
  Cloud,
  Shield,
  Zap,
  Globe,
  Lock,
  ArrowRight,
  Users,
  MessageCircle,
  Github,
  Twitter,
} from 'lucide-react';

const About = () => {
  const features = [
    {
      icon: Hexagon,
      title: 'Polygon Powered',
      desc: 'Built on Polygon Network for lightning-fast transactions and near-zero gas fees.',
      color: 'purple'
    },
    {
      icon: Cloud,
      title: 'IPFS Storage',
      desc: 'Every NFT is permanently stored on IPFS. Decentralized and tamper-proof.',
      color: 'blue'
    },
    {
      icon: Shield,
      title: 'Secure & Verified',
      desc: 'ERC-721 standard smart contracts with full on-chain transparency.',
      color: 'green'
    },
    {
      icon: Zap,
      title: 'Low Fees',
      desc: 'Only 2.5% marketplace fee. Gas fees under $0.01 on Polygon.',
      color: 'pink'
    },
    {
      icon: Lock,
      title: 'True Ownership',
      desc: 'Your NFTs are truly yours. Stored in your wallet with verifiable provenance.',
      color: 'orange'
    },
    {
      icon: Globe,
      title: 'Global Marketplace',
      desc: 'Buy, sell, and discover NFTs from creators worldwide. Borderless and permissionless.',
      color: 'cyan'
    },
  ];

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#e91e8c]/20 rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[128px]" />
        </div>

        <div className="relative max-w-5xl mx-auto px-4 py-20 text-center">
          <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-[#e91e8c]/10 border border-[#e91e8c]/20 mb-6">
            <Heart className="w-4 h-4 text-[#e91e8c]" />
            <span className="text-sm text-[#e91e8c] font-medium">The Future of Digital Art</span>
          </div>

          <h1 className="text-5xl md:text-7xl font-black mb-6 leading-tight">
            Building the{' '}
            <span className="gradient-text">Decentralized</span>
            <br />
            Future of NFTs
          </h1>

          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed">
            BlockBazaar is a next-generation NFT marketplace built on Polygon Network with IPFS storage.
            We empower creators to own, sell, and monetize their digital art — truly.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/explore" className="btn-primary px-8 py-4 rounded-xl text-lg font-bold text-white inline-flex items-center group">
              Explore NFTs
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/create" className="px-8 py-4 rounded-xl text-lg font-bold text-white border-2 border-[#e91e8c] hover:bg-[#e91e8c]/10 transition-all inline-flex items-center">
              Create Your First NFT
            </Link>
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-sm font-bold text-[#e91e8c] uppercase tracking-wider">Our Mission</span>
              <h2 className="text-4xl md:text-5xl font-bold text-white mt-3 mb-6 leading-tight">
                Democratizing Digital
                <br />
                <span className="gradient-text">Ownership</span>
              </h2>
              <p className="text-gray-400 text-lg leading-relaxed mb-6">
                We believe every creator deserves true ownership of their work. BlockBazaar was founded 
                with a simple mission: make NFTs accessible, affordable, and useful for everyone — 
                not just crypto whales.
              </p>
              <p className="text-gray-400 text-lg leading-relaxed">
                By leveraging Polygon's low fees and IPFS's decentralized storage, we've built a platform 
                where artists can mint NFTs for pennies, collectors can buy without gas headaches, 
                and art lives forever on the distributed web.
              </p>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-3xl bg-gradient-to-br from-[#e91e8c]/20 via-purple-600/20 to-blue-500/20 border border-[#1f1f1f] p-8 flex items-center justify-center">
                <div className="grid grid-cols-2 gap-4 w-full">
                  <div className="aspect-square rounded-2xl bg-[#141414] border border-[#1f1f1f] flex flex-col items-center justify-center p-4 hover:border-[#e91e8c]/30 transition-all">
                    <Hexagon className="w-10 h-10 text-purple-400 mb-2" />
                    <span className="text-xs font-semibold text-gray-300">Polygon</span>
                  </div>
                  <div className="aspect-square rounded-2xl bg-[#141414] border border-[#1f1f1f] flex flex-col items-center justify-center p-4 hover:border-blue-500/30 transition-all">
                    <Cloud className="w-10 h-10 text-blue-400 mb-2" />
                    <span className="text-xs font-semibold text-gray-300">IPFS</span>
                  </div>
                  <div className="aspect-square rounded-2xl bg-[#141414] border border-[#1f1f1f] flex flex-col items-center justify-center p-4 hover:border-green-500/30 transition-all">
                    <Shield className="w-10 h-10 text-green-400 mb-2" />
                    <span className="text-xs font-semibold text-gray-300">Secure</span>
                  </div>
                  <div className="aspect-square rounded-2xl bg-[#141414] border border-[#1f1f1f] flex flex-col items-center justify-center p-4 hover:border-[#e91e8c]/30 transition-all">
                    <Zap className="w-10 h-10 text-[#e91e8c] mb-2" />
                    <span className="text-xs font-semibold text-gray-300">Fast</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 bg-gradient-to-b from-transparent via-[#e91e8c]/5 to-transparent">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Why BlockBazaar?</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">Everything you need in an NFT marketplace, nothing you don't.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feat, i) => (
              <div key={i} className="group p-8 bg-[#141414] rounded-2xl border border-[#1f1f1f] hover:border-[#e91e8c]/30 transition-all card-hover">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${
                  feat.color === 'purple' ? 'bg-purple-500/20' :
                  feat.color === 'blue' ? 'bg-blue-500/20' :
                  feat.color === 'green' ? 'bg-green-500/20' :
                  feat.color === 'pink' ? 'bg-[#e91e8c]/20' :
                  feat.color === 'orange' ? 'bg-orange-500/20' :
                  'bg-cyan-500/20'
                }`}>
                  <feat.icon className={`w-7 h-7 ${
                    feat.color === 'purple' ? 'text-purple-400' :
                    feat.color === 'blue' ? 'text-blue-400' :
                    feat.color === 'green' ? 'text-green-400' :
                    feat.color === 'pink' ? 'text-[#e91e8c]' :
                    feat.color === 'orange' ? 'text-orange-400' :
                    'text-cyan-400'
                  }`} />
                </div>
                <h3 className="text-xl font-bold text-white mb-3 group-hover:text-[#e91e8c] transition-colors">{feat.title}</h3>
                <p className="text-gray-400 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24 bg-gradient-to-b from-transparent via-[#e91e8c]/5 to-transparent">
        <div className="max-w-6xl mx-auto px-4">
          <div className="text-center mb-16">
            <Users className="w-12 h-12 text-[#e91e8c] mx-auto mb-4" />
            <h2 className="text-4xl md:text-5xl font-bold gradient-text mb-4">Meet The Team</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">The talented people building BlockBazaar.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[{ name: 'Aditya Sharma', avatar: 'A' }, { name: 'Anugya Chidar', avatar: 'A' }, { name: 'Ayush Tripathi', avatar: 'A' }, { name: 'Hemant Rathore', avatar: 'H' }].map((member, i) => (
              <div key={i} className="group text-center card-hover cursor-pointer">
                <div className="relative w-28 h-28 mx-auto mb-4">
                  <div className="w-full h-full rounded-full bg-gradient-to-br from-[#e91e8c] via-purple-600 to-blue-500 p-[3px]">
                    <div className="w-full h-full rounded-full bg-[#141414] flex items-center justify-center">
                      <span className="text-3xl font-black gradient-text">{member.avatar}</span>
                    </div>
                  </div>
                </div>
                <h3 className="font-bold text-white group-hover:text-[#e91e8c] transition-colors">{member.name}</h3>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-24">
        <div className="max-w-4xl mx-auto px-4">
          <div className="relative p-12 rounded-3xl bg-gradient-to-r from-[#e91e8c]/20 via-purple-600/20 to-blue-500/20 border border-[#e91e8c]/20 text-center overflow-hidden">
            <div className="absolute inset-0 bg-[#0a0a0a]/60 backdrop-blur-sm" />
            <div className="relative z-10">
              <Zap className="w-16 h-16 text-[#e91e8c] mx-auto mb-6" />
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Start Creating?</h2>
              <p className="text-gray-300 text-lg mb-8 max-w-xl mx-auto">
                Join thousands of creators already using BlockBazaar. Mint your first NFT today.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link to="/create" className="btn-primary px-8 py-4 rounded-xl text-lg font-bold text-white inline-flex items-center group">
                  Create Your NFT
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link to="/explore" className="px-8 py-4 rounded-xl text-lg font-bold text-white border-2 border-white/20 hover:border-white/40 transition-all inline-flex items-center">
                  Browse Marketplace
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-[#1f1f1f] pt-12 pb-8">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-[#e91e8c] to-[#c41575] rounded-lg flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold gradient-text">BlockBazaar</span>
              </div>
              <p className="text-sm text-gray-500 leading-relaxed">
                The next-generation NFT marketplace on Polygon Network.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Marketplace</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/explore" className="text-gray-400 hover:text-[#e91e8c] transition-colors">Explore NFTs</Link></li>
                <li><Link to="/create" className="text-gray-400 hover:text-[#e91e8c] transition-colors">Create NFT</Link></li>
                <li><Link to="/artists" className="text-gray-400 hover:text-[#e91e8c] transition-colors">Artists</Link></li>
                <li><Link to="/profile" className="text-gray-400 hover:text-[#e91e8c] transition-colors">My Profile</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><Link to="/about" className="text-gray-400 hover:text-[#e91e8c] transition-colors">About Us</Link></li>
                <li><Link to="/ipfs" className="text-gray-400 hover:text-[#e91e8c] transition-colors">IPFS Infrastructure</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Platform</h4>
              <ul className="space-y-2 text-sm">
                <li><span className="text-gray-400">Built on Polygon</span></li>
                <li><span className="text-gray-400">Stored on IPFS</span></li>
                <li><span className="text-gray-400">Decentralized & Secure</span></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#1f1f1f] pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-gray-500">
              © 2024 BlockBazaar. Built on <span className="text-purple-400">Polygon Network</span>.
            </p>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span className="flex items-center"><Hexagon className="w-3 h-3 mr-1 text-purple-400" /> Polygon</span>
              <span className="flex items-center"><Cloud className="w-3 h-3 mr-1 text-blue-400" /> IPFS</span>
              <span className="flex items-center"><Shield className="w-3 h-3 mr-1 text-green-400" /> Secure</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default About;
