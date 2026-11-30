// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract BlockBazaarNFT is ERC721, ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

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

    event MetadataUpdated(
        uint256 indexed tokenId,
        string name,
        string description
    );

    constructor() ERC721("BlockBazaar NFT", "BBNFT") Ownable(msg.sender) {}

    function mintNFT(
        address recipient,
        string memory name,
        string memory description,
        string memory category,
        string memory uri
    ) public returns (uint256) {
        _nextTokenId += 1;
        uint256 newItemId = _nextTokenId;

        _safeMint(recipient, newItemId);
        _setTokenURI(newItemId, uri);

        _nftMetadata[newItemId] = NFTMetadata({
            name: name,
            description: description,
            category: category,
            creator: recipient,
            createdAt: block.timestamp
        });

        _creatorTokens[recipient].push(newItemId);

        emit NFTMinted(newItemId, name, recipient, uri);

        return newItemId;
    }

    function getNFTMetadata(uint256 tokenId)
        public
        view
        returns (
            string memory name,
            string memory description,
            string memory category,
            address creator,
            uint256 createdAt
        )
    {
        require(_ownerOf(tokenId) != address(0), "NFT: Query for nonexistent token");
        NFTMetadata storage meta = _nftMetadata[tokenId];
        return (
            meta.name,
            meta.description,
            meta.category,
            meta.creator,
            meta.createdAt
        );
    }

    function getTokensByCreator(address creator) public view returns (uint256[] memory) {
        return _creatorTokens[creator];
    }

    function totalSupply() public view returns (uint256) {
        return _nextTokenId;
    }

    function updateTokenURI(uint256 tokenId, string memory newTokenURI) public {
        require(
            ownerOf(tokenId) == msg.sender || _nftMetadata[tokenId].creator == msg.sender,
            "NFT: Only owner or creator can update"
        );
        _setTokenURI(tokenId, newTokenURI);
        NFTMetadata storage meta = _nftMetadata[tokenId];
        emit MetadataUpdated(tokenId, meta.name, meta.description);
    }

    function tokenURI(uint256 tokenId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (string memory)
    {
        return super.tokenURI(tokenId);
    }

    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
