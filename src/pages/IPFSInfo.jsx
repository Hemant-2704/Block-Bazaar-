import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
  import {
    ArrowLeft,
    Cloud,
    Database,
    Shield,
    CheckCircle2,
    Server,
    Globe,
    Lock,
    Zap,
    ExternalLink,
    Copy,
    RefreshCw,
    Hexagon
  } from 'lucide-react';

const IPFSInfo = () => {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    checkIPFSStatus();
  }, []);

  const checkIPFSStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ipfs-upload');
      const data = await res.json();
      setStatus(data);
    } catch (err) {
      console.error(err);
      setStatus({ error: 'Failed to connect to IPFS' });
    } finally {
      setLoading(false);
    }
  };

  const copyGatewayUrl = () => {
    navigator.clipboard.writeText('https://gateway.pinata.cloud/ipfs/');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-5xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <Link to="/" className="inline-flex items-center space-x-2 text-gray-400 hover:text-[#e91e8c] transition-colors mb-4">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold gradient-text">IPFS Infrastructure</h1>
            <p className="text-gray-400 mt-2 max-w-2xl">
              Decentralized storage powered by IPFS and Pinata. Every NFT is permanently stored across the distributed web.
            </p>
          </div>
        </div>

        {/* Connection Status Card */}
        <div className="mb-10 p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                loading ? 'bg-yellow-500/20' : status?.status === 'connected' ? 'bg-green-500/20' : 'bg-red-500/20'
              }`}>
                {loading ? (
                  <RefreshCw className="w-7 h-7 text-yellow-400 animate-spin" />
                ) : status?.status === 'connected' ? (
                  <Server className="w-7 h-7 text-green-400" />
                ) : (
                  <Server className="w-7 h-7 text-red-400" />
                )}
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">Pinata IPFS Gateway</h3>
                <p className="text-sm text-gray-400">
                  {loading ? 'Checking connection...' :
                   status?.status === 'connected' ? 'Connected & Operational' :
                   'Connection Failed'}
                </p>
                {status?.gateway && (
                  <p className="text-xs text-gray-500 font-mono mt-1">{status.gateway}</p>
                )}
              </div>
            </div>
            <button
              onClick={checkIPFSStatus}
              className="px-5 py-2.5 rounded-xl bg-[#1f1f1f] text-gray-300 hover:text-[#e91e8c] border border-[#1f1f1f] hover:border-[#e91e8c]/50 transition-all text-sm font-medium flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Recheck</span>
            </button>
          </div>
        </div>

        {/* How It Works */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">How IPFS Storage Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[{
              icon: UploadIcon,
              title: '1. Upload',
              desc: 'Artist uploads NFT image through our platform', color: 'pink'
            }, {
              icon: Cloud,
              title: '2. Pin to IPFS',
              desc: 'Image & metadata are pinned to IPFS via Pinata', color: 'blue'
            }, {
              icon: Database,
              title: '3. Get CID',
              desc: 'Receive unique Content Identifier (CID) hash', color: 'purple'
            }, {
              icon: Shield,
              title: '4. On-Chain',
              desc: 'Token URI (ipfs://CID) stored in smart contract', color: 'green'
            }].map((step, i) => (
              <div key={i} className="relative p-5 bg-[#141414] rounded-2xl border border-[#1f1f1f] group hover:border-[#e91e8c]/30 transition-all">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-${step.color === 'pink' ? '[#e91e8c]' : step.color === 'blue' ? 'blue-500' : step.color === 'purple' ? 'purple-500' : 'green-500'}/20`}>
                  <step.icon className={`w-6 h-6 text-${step.color === 'pink' ? '[#e91e8c]' : step.color === 'blue' ? 'blue-400' : step.color === 'purple' ? 'purple-400' : 'green-400'}`} />
                </div>
                <h3 className="font-bold text-white mb-1">{step.title}</h3>
                <p className="text-sm text-gray-400">{step.desc}</p>
                {i < 3 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 w-4 h-0.5 bg-[#1f1f1f]" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-12">
          {[
            { icon: Globe, title: 'Decentralized', desc: 'No single point of failure. Content replicated globally.' },
            { icon: Lock, title: 'Tamper-Proof', desc: 'Content addressing ensures files cannot be altered.' },
            { icon: Zap, title: 'Fast CDN', desc: 'Pinata dedicated gateways for lightning-fast delivery.' },
            { icon: Shield, title: 'Permanent', desc: 'Pinned content remains available as long as you choose.' },
            { icon: Database, title: 'Metadata Standard', desc: 'OpenSea-compatible JSON metadata format.' },
            { icon: CheckCircle2, title: 'Verifiable', desc: 'CID hashes allow anyone to verify content integrity.' },
          ].map((feat, i) => (
            <div key={i} className="flex items-start space-x-3 p-4 bg-[#141414] rounded-xl border border-[#1f1f1f]">
              <div className="p-2 rounded-lg bg-[#e91e8c]/20 mt-0.5">
                <feat.icon className="w-4 h-4 text-[#e91e8c]" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{feat.title}</p>
                <p className="text-xs text-gray-400 mt-1">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Technical Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <Cloud className="w-5 h-5 text-blue-400 mr-2" />
              Pinata Configuration
            </h3>
            <div className="space-y-3 text-sm">
              <InfoRow label="Service" value="Pinata IPFS Pinning" />
              <InfoRow label="API Version" value="v3 (JWT Auth)" />
              <InfoRow label="Gateway" value="gateway.pinata.cloud" mono />
              <InfoRow label="CID Version" value="v1 (SHA-256)" />
              <InfoRow label="Replication" value="Free Tier: 1 Region" />
            </div>
          </div>

          <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center">
              <Database className="w-5 h-5 text-purple-400 mr-2" />
              Gateway Access
            </h3>
            <div className="space-y-3">
              <div className="bg-[#0d0d0d] rounded-lg p-3 flex items-center justify-between">
                <code className="text-sm text-blue-400 font-mono truncate">https://gateway.pinata.cloud/ipfs/&lt;CID&gt;</code>
                <button onClick={copyGatewayUrl} className="shrink-0 ml-3 text-gray-400 hover:text-[#e91e8c]">
                  {copied ? <CheckCircle2 className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-xs text-gray-400">
                Any IPFS CID can be accessed publicly through the Pinata gateway.
                No authentication required for reading.
              </p>
              <a
                href="https://gateway.pinata.cloud"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-1 text-sm text-blue-400 hover:text-blue-300 mt-2"
              >
                <span>Open Gateway</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        {/* Metadata Example */}
        <div className="mt-8 p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center">
            <FileJsonIcon className="w-5 h-5 text-purple-400 mr-2" />
            IPFS Metadata Structure (OpenSea Compatible)
          </h3>
          <pre className="bg-[#0d0d0d] rounded-xl p-4 overflow-x-auto text-sm leading-relaxed">
            <code className="font-mono text-gray-300">
{`{
  "name": "Cosmic Dreamer #001",
  "description": "A mesmerizing journey...",
  "image": "ipfs://QmAbc123...",
  "attributes": [
    { "trait_type": "Category", "value": "Art" },
    { "trait_type": "Creator", "value": "CryptoArtist" },
    { "trait_type": "Blockchain", "value": "Polygon" },
    { "trait_type": "Standard", "value": "ERC-721" },
    { "trait_type": "Storage", "value": "IPFS" },
    { "trait_type": "Network", "value": "Polygon Mainnet" }
  ]
}`}
            </code>
          </pre>
        </div>
      </div>
    </div>
  );
};

// Helper components
const UploadIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

const FileJsonIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><path d="M10 12a2 2 0 0 0-1.297 3.528l-1.703 2.472" /><path d="M12.5 15.5 11 18" /><circle cx="14" cy="14" r="1" /><circle cx="10" cy="17" r="1" />
  </svg>
);

const InfoRow = ({ label, value, mono }) => (
  <div className="flex items-center justify-between py-1.5 border-b border-[#1f1f1f]/50 last:border-0">
    <span className="text-gray-400">{label}</span>
    <span className={`${mono ? 'font-mono text-xs' : ''} text-white text-right truncate max-w-[220px]}`}>
      {value}
    </span>
  </div>
);

export default IPFSInfo;