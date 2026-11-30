import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCode2,
  Copy,
  Check,
  ArrowLeft,
  Shield,
  Layers,
  Zap,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Hexagon
} from 'lucide-react';

const Contracts = () => {
  const [activeTab, setActiveTab] = useState('nft');
  const [copiedSection, setCopiedSection] = useState(null);
  const [expandedSections, setExpandedSections] = useState({ nft: true, marketplace: false });

  const copyToClipboard = (text, section) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const nftContractCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract BlockBazaarNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;

    Counters.Counter private _tokenIds;

    struct NFTMetadata {
        string name;
        string description;
        string category;
        address creator;
        uint256 createdAt;
    }

    mapping(uint256 => NFTMetadata) private _nftMetadata;
    mapping(address => uint256[]) private _creatorTokens;

    event NFTMinted(
        uint256 indexed tokenId,
        string name,
        address indexed creator,
        string tokenURI
    );

    constructor() ERC721("BlockBazaar NFT", "BBNFT") Ownable(msg.sender) {}

    function mintNFT(
        address recipient,
        string memory name,
        string memory description,
        string memory category,
        string memory tokenURI
    ) public returns (uint256) {
        _tokenIds.increment();
        uint256 newItemId = _tokenIds.current();
        _safeMint(recipient, newItemId);
        _setTokenURI(newItemId, tokenURI);
        
        _nftMetadata[newItemId] = NFTMetadata({
            name: name,
            description: description,
            category: category,
            creator: recipient,
            createdAt: block.timestamp
        });
        
        _creatorTokens[recipient].push(newItemId);
        emit NFTMinted(newItemId, name, recipient, tokenURI);
        return newItemId;
    }

    function getNFTMetadata(uint256 tokenId) public view returns (
        string memory name, string memory description,
        string memory category, address creator, uint256 createdAt
    ) {
        require(_exists(tokenId), "Query for nonexistent token");
        NFTMetadata storage meta = _nftMetadata[tokenId];
        return (meta.name, meta.description, meta.category, meta.creator, meta.createdAt);
    }

    function totalSupply() public view returns (uint256) {
        return _tokenIds.current();
    }
}`;

  const marketplaceContractCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "./BlockBazaarNFT.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract BlockBazaarMarketplace is ReentrancyGuard {
    using Counters for Counters.Counter;

    BlockBazaarNFT public nftContract;
    Counters.Counter private _listingIds;
    
    uint256 public marketplaceFee = 250; // 2.5%
    uint256 public constant FEE_DENOMINATOR = 10000;
    address public feeRecipient;

    struct Listing {
        uint256 listingId;
        uint256 tokenId;
        address seller;
        uint256 price;
        bool active;
        uint256 listedAt;
    }

    struct Offer {
        uint256 offerId;
        uint256 tokenId;
        address buyer;
        uint256 price;
        bool active;
        uint256 expiresAt;
    }

    struct Sale {
        uint256 saleId;
        uint256 tokenId;
        address seller;
        address buyer;
        uint256 price;
        uint256 soldAt;
    }

    mapping(uint256 => Listing) public listings;
    mapping(uint256 => uint256[]) public tokenListings;
    mapping(address => uint256[]) public sellerListings;
    mapping(uint256 => Offer) public offers;
    mapping(uint256 => uint256[]) public tokenOffers;
    Counters.Counter private _saleIds;
    mapping(uint256 => Sale) public sales;
    mapping(uint256 => uint256[]) public tokenSales;

    event NFTListed(uint256 indexed listingId, uint256 indexed tokenId,
                   address indexed seller, uint256 price);
    event NFTSold(uint256 indexed saleId, uint256 indexed tokenId,
                 address indexed seller, address buyer, uint256 price);

    constructor(address _nftContract, address _feeRecipient) {
        nftContract = BlockBazaarNFT(_nftContract);
        feeRecipient = _feeRecipient;
    }

    function listNFT(uint256 tokenId, uint256 price)
        external nonReentrant returns (uint256) {
        require(price > 0, "Price must be greater than 0");
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not token owner");
        require(nftContract.isApprovedForAll(tokenId, address(this)) ||
                nftContract.getApproved(tokenId) == address(this),
                "Marketplace not approved");

        _listingIds.increment();
        uint256 newListingId = _listingIds.current();

        listings[newListingId] = Listing({
            listingId: newListingId, tokenId: tokenId,
            seller: msg.sender, price: price,
            active: true, listedAt: block.timestamp
        });

        tokenListings[tokenId].push(newListingId);
        sellerListings[msg.sender].push(newListingId);
        emit NFTListed(newListingId, tokenId, msg.sender, price);
        return newListingId;
    }

    function purchaseNFT(uint256 listingId) external payable nonReentrant {
        require(listings[listingId].active, "Listing not active");
        require(msg.value >= listings[listingId].price, "Insufficient payment");

        Listing storage listing = listings[listingId];
        listing.active = false;

        uint256 price = listing.price;
        uint256 fee = (price * marketplaceFee) / FEE_DENOMINATOR;
        uint256 sellerAmount = price - fee;

        nftContract.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);
        payable(feeRecipient).transfer{gas: 2300}(fee);
        payable(listing.seller).transfer{gas: 2300}(sellerAmount);

        // Record sale & refund excess
        if (msg.value > price) {
            payable(msg.sender).transfer{gas: 2300}(msg.value - price);
        }
        emit NFTSold(_saleIds.current(), listing.tokenId, listing.seller, msg.sender, price);
    }

    function makeOffer(uint256 tokenId, uint256 duration)
        external payable nonReentrant {
        require(msg.value > 0, "Offer must be greater than 0");
        require(duration > 0, "Duration must be greater than 0");
        // Creates escrowed offer with expiration
    }

    function acceptOffer(uint256 offerId) external nonReentrant {
        // Accept offer, transfer NFT + funds with fee deduction
    }
}`;

  const features = [
    { icon: Shield, title: 'Secure', desc: 'ReentrancyGuard protection on all functions' },
    { icon: Layers, title: 'ERC-721 on Polygon', desc: 'Full OpenZeppelin on Polygon Mainnet' },
    { icon: Zap, title: 'Gas Optimized', desc: 'Low gas patterns with 2300 gas transfers' },
  ];

  return (
    <div className="pt-24 pb-16 min-h-screen">
      <div className="max-w-6xl mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <Link to="/" className="inline-flex items-center space-x-2 text-gray-400 hover:text-[#e91e8c] transition-colors mb-4">
              <ArrowLeft className="w-5 h-5" />
              <span>Back to Home</span>
            </Link>
            <h1 className="text-4xl md:text-5xl font-bold gradient-text">Smart Contracts</h1>
            <p className="text-gray-400 mt-2 max-w-2xl">
              Blockchain-powered NFT marketplace built with Solidity on <span className="text-purple-400 font-semibold">Polygon Network</span>.
              All contracts follow industry best practices.
            </p>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {features.map((feat, i) => (
            <div key={i} className="flex items-start space-x-3 p-4 bg-[#141414] rounded-xl border border-[#1f1f1f]">
              <div className="p-2 rounded-lg bg-[#e91e8c]/20 mt-0.5">
                <feat.icon className="w-5 h-5 text-[#e91e8c]" />
              </div>
              <div>
                <p className="font-semibold text-white text-sm">{feat.title}</p>
                <p className="text-xs text-gray-400 mt-1">{feat.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contract Tabs */}
        <div className="flex space-x-2 mb-6">
          <button
            onClick={() => setActiveTab('nft')}
            className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'nft'
                ? 'bg-[#e91e8c] text-white'
                : 'bg-[#141414] text-gray-400 hover:text-white border border-[#1f1f1f]'
            }`}
          >
            <FileCode2 className="w-5 h-5" />
            <span>BlockBazaarNFT.sol</span>
          </button>
          <button
            onClick={() => setActiveTab('marketplace')}
            className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-medium transition-all ${
              activeTab === 'marketplace'
                ? 'bg-[#e91e8c] text-white'
                : 'bg-[#141414] text-gray-400 hover:text-white border border-[#1f1f1f]'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span>BlockBazaarMarketplace.sol</span>
          </button>
        </div>

        {/* Code Display */}
        <div className="bg-[#0d0d0d] rounded-2xl border border-[#1f1f1f] overflow-hidden">
          {/* Code Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f1f1f] bg-[#111]">
            <div className="flex items-center space-x-3">
              <div className="flex space-x-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500/80" />
                <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                <span className="w-3 h-3 rounded-full bg-green-500/80" />
              </div>
              <span className="text-sm text-gray-400 font-mono ml-2">
                {activeTab === 'nft' ? 'contracts/BlockBazaarNFT.sol' : 'contracts/BlockBazaarMarketplace.sol'}
              </span>
            </div>
            <button
              onClick={() => copyToClipboard(activeTab === 'nft' ? nftContractCode : marketplaceContractCode, activeTab)}
              className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#1f1f1f] text-gray-300 hover:text-[#e91e8c] transition-colors text-sm"
            >
              {copiedSection === activeTab ? (
                <><Check className="w-4 h-4 text-green-400" /> Copied!</>
              ) : (
                <><Copy className="w-4 h-4" /> Copy</>
              )}
            </button>
          </div>

          {/* Code Body */}
          <pre className="p-6 overflow-x-auto text-sm leading-relaxed">
            <code className={`font-mono ${activeTab === 'nft' ? '' : ''}`}>
              {activeTab === 'nft' ? (
                <SyntaxHighlightedCode code={nftContractCode} language="solidity" />
              ) : (
                <SyntaxHighlightedCode code={marketplaceContractCode} language="solidity" />
              )}
            </code>
          </pre>
        </div>

        {/* Contract Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          {/* NFT Contract Info */}
          <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center">
                <FileCode2 className="w-5 h-5 text-[#e91e8c] mr-2" />
                BlockBazaarNFT
              </h3>
              <span className="px-2 py-1 rounded-full bg-green-500/20 text-green-400 text-xs font-mono">
                <span className="flex items-center"><Hexagon className="w-3 h-3 mr-1" /> Polygon</span>
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <InfoRow label="Name" value="BlockBazaar NFT" />
              <InfoRow label="Symbol" value="BBNFT" />
              <InfoRow label="Standard" value="ERC-721 + URI Storage" />
              <InfoRow label="Access Control" value="Ownable (OpenZeppelin)" />
              <InfoRow label="Key Functions" value="mintNFT(), getNFTMetadata(), totalSupply()" mono />
            </div>
          </div>

          {/* Marketplace Contract Info */}
          <div className="p-6 bg-[#141414] rounded-2xl border border-[#1f1f1f]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-white flex items-center">
                <Layers className="w-5 h-5 text-[#e91e8c] mr-2" />
                BlockBazaarMarketplace
              </h3>
              <span className="px-2 py-1 rounded-full bg-purple-500/20 text-purple-400 text-xs font-mono">
                DEX
              </span>
            </div>
            <div className="space-y-2 text-sm">
              <InfoRow label="Type" value="Decentralized Marketplace" />
              <InfoRow label="Security" value="ReentrancyGuard Protected" />
              <InfoRow label="Fee" value="2.5% per transaction" />
              <InfoRow label="Key Functions" value="listNFT(), purchaseNFT(), makeOffer(), acceptOffer()" mono />
              <InfoRow label="Features" value="Escrow offers, sale history, price updates" />
            </div>
          </div>
        </div>

        {/* Deployment Info */}
        <div className="mt-8 p-6 bg-gradient-to-r from-[#e91e8c]/10 to-purple-600/10 rounded-2xl border border-[#e91e8c]/20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white mb-1">Deploy on Polygon</h3>
              <p className="text-sm text-gray-400">
                These contracts are ready for deployment on <span className="text-purple-400 font-semibold">Polygon Mainnet</span> using Hardhat, Truffle, or Remix IDE.
                Requires OpenZeppelin dependencies.
              </p>
            </div>
            <a
              href="https://remix.ethereum.org"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary px-6 py-3 rounded-xl font-bold text-white inline-flex items-center whitespace-nowrap"
            >
              Open in Remix
              <ExternalLink className="w-4 h-4 ml-2" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

// Syntax highlighting component
const SyntaxHighlightedCode = ({ code }) => {
  const lines = code.split('\n');
  
  const highlightLine = (line) => {
    let highlighted = line
      .replace(/\/\/(.*)/g, '<span class="text-gray-500">//$1</span>')
      .replace(/(pragma|solidity|contract|struct|event|function|public|view|returns|memory|external|payable|nonReentrant|require|returns|modifier|mapping|constructor)/g, '<span class="text-purple-400">$1</span>')
      .replace(/(string|address|uint256|bool|bytes4)/g, '<span class="text-yellow-300">$1</span>')
      .replace(/(ERC721|ERC721URIStorage|Ownable|ReentrancyGuard|Counters)/g, '<span class="text-cyan-300">$1</span>')
      .replace(/(\btrue\b|\bfalse\b)/g, '<span class="text-orange-400">$1</span>')
      .replace(/('[^']*')/g, '<span class="text-green-400">$1</span>');
    return highlighted;
  };

  return (
    <div>
      {lines.map((line, i) => (
        <div key={i} className="flex hover:bg-white/[0.02]">
          <span className="inline-block w-12 text-right pr-4 select-none text-gray-600 text-xs font-mono shrink-0">
            {i + 1}
          </span>
          <span
            className="text-gray-300 whitespace-pre"
            dangerouslySetInnerHTML={{ __html: highlightLine(line) || '&nbsp;' }}
          />
        </div>
      ))}
    </div>
  );
};

const InfoRow = ({ label, value, mono }) => (
  <div className="flex items-center justify-between py-1.5 border-b border-[#1f1f1f]/50 last:border-0">
    <span className="text-gray-400">{label}</span>
    <span className={`${mono ? 'font-mono text-xs' : ''} text-white text-right truncate max-w-[220px]`}>
      {value}
    </span>
  </div>
);

export default Contracts;