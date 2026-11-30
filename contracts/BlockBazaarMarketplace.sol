// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./BlockBazaarNFT.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract BlockBazaarMarketplace is ReentrancyGuard {
    BlockBazaarNFT public nftContract;

    uint256 private _nextListingId;
    uint256 private _nextOfferId;
    uint256 private _nextSaleId;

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

    mapping(uint256 => Sale) public sales;
    mapping(uint256 => uint256[]) public tokenSales;

    event NFTListed(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed seller,
        uint256 price
    );

    event NFTSold(
        uint256 indexed saleId,
        uint256 indexed tokenId,
        address indexed seller,
        address buyer,
        uint256 price
    );

    event ListingCancelled(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        address indexed seller
    );

    event PriceUpdated(
        uint256 indexed listingId,
        uint256 indexed tokenId,
        uint256 oldPrice,
        uint256 newPrice
    );

    event OfferMade(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address indexed buyer,
        uint256 price
    );

    event OfferAccepted(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address seller,
        address buyer,
        uint256 price
    );

    event OfferCancelled(
        uint256 indexed offerId,
        uint256 indexed tokenId,
        address indexed buyer
    );

    constructor(address _nftContract, address _feeRecipient) {
        require(_nftContract != address(0), "Invalid NFT contract");
        require(_feeRecipient != address(0), "Invalid fee recipient");
        nftContract = BlockBazaarNFT(_nftContract);
        feeRecipient = _feeRecipient;
    }

    function _safeTransferETH(address to, uint256 amount) private {
        if (amount == 0) return;
        (bool success, ) = payable(to).call{value: amount}("");
        require(success, "Native token transfer failed");
    }

    function listNFT(uint256 tokenId, uint256 price) external nonReentrant returns (uint256) {
        require(price > 0, "Price must be greater than 0");
        require(nftContract.ownerOf(tokenId) == msg.sender, "Not token owner");
        require(
            nftContract.isApprovedForAll(msg.sender, address(this)) ||
                nftContract.getApproved(tokenId) == address(this),
            "Marketplace not approved"
        );

        _nextListingId += 1;
        uint256 newListingId = _nextListingId;

        listings[newListingId] = Listing({
            listingId: newListingId,
            tokenId: tokenId,
            seller: msg.sender,
            price: price,
            active: true,
            listedAt: block.timestamp
        });

        tokenListings[tokenId].push(newListingId);
        sellerListings[msg.sender].push(newListingId);

        emit NFTListed(newListingId, tokenId, msg.sender, price);

        return newListingId;
    }

    function purchaseNFT(uint256 listingId) external payable nonReentrant {
        Listing storage listing = listings[listingId];
        require(listing.active, "Listing not active");
        require(msg.value >= listing.price, "Insufficient payment");
        require(nftContract.ownerOf(listing.tokenId) == listing.seller, "Seller no longer owns token");

        listing.active = false;

        uint256 price = listing.price;
        uint256 fee = (price * marketplaceFee) / FEE_DENOMINATOR;
        uint256 sellerAmount = price - fee;

        nftContract.safeTransferFrom(listing.seller, msg.sender, listing.tokenId);

        _safeTransferETH(feeRecipient, fee);
        _safeTransferETH(listing.seller, sellerAmount);

        _nextSaleId += 1;
        uint256 newSaleId = _nextSaleId;

        sales[newSaleId] = Sale({
            saleId: newSaleId,
            tokenId: listing.tokenId,
            seller: listing.seller,
            buyer: msg.sender,
            price: price,
            soldAt: block.timestamp
        });

        tokenSales[listing.tokenId].push(newSaleId);

        emit NFTSold(newSaleId, listing.tokenId, listing.seller, msg.sender, price);

        if (msg.value > price) {
            _safeTransferETH(msg.sender, msg.value - price);
        }
    }

    function cancelListing(uint256 listingId) external nonReentrant {
        require(listings[listingId].active, "Listing not active");
        require(listings[listingId].seller == msg.sender, "Not your listing");
        listings[listingId].active = false;
        emit ListingCancelled(listingId, listings[listingId].tokenId, msg.sender);
    }

    function updateListingPrice(uint256 listingId, uint256 newPrice) external nonReentrant {
        require(listings[listingId].active, "Listing not active");
        require(listings[listingId].seller == msg.sender, "Not your listing");
        require(newPrice > 0, "Price must be greater than 0");
        uint256 oldPrice = listings[listingId].price;
        listings[listingId].price = newPrice;
        emit PriceUpdated(listingId, listings[listingId].tokenId, oldPrice, newPrice);
    }

    function makeOffer(uint256 tokenId, uint256 duration) external payable nonReentrant {
        require(msg.value > 0, "Offer must be greater than 0");
        require(duration > 0, "Duration must be greater than 0");
        require(nftContract.ownerOf(tokenId) != msg.sender, "Cannot offer on own NFT");

        _nextOfferId += 1;
        uint256 newOfferId = _nextOfferId;

        offers[newOfferId] = Offer({
            offerId: newOfferId,
            tokenId: tokenId,
            buyer: msg.sender,
            price: msg.value,
            active: true,
            expiresAt: block.timestamp + duration
        });

        tokenOffers[tokenId].push(newOfferId);
        emit OfferMade(newOfferId, tokenId, msg.sender, msg.value);
    }

    function acceptOffer(uint256 offerId) external nonReentrant {
        Offer storage offer = offers[offerId];
        require(offer.active, "Offer not active");
        require(block.timestamp <= offer.expiresAt, "Offer expired");
        require(nftContract.ownerOf(offer.tokenId) == msg.sender, "Not token owner");

        offer.active = false;

        uint256 price = offer.price;
        uint256 fee = (price * marketplaceFee) / FEE_DENOMINATOR;
        uint256 sellerAmount = price - fee;

        nftContract.safeTransferFrom(msg.sender, offer.buyer, offer.tokenId);
        _safeTransferETH(feeRecipient, fee);
        _safeTransferETH(msg.sender, sellerAmount);

        _nextSaleId += 1;
        uint256 newSaleId = _nextSaleId;

        sales[newSaleId] = Sale({
            saleId: newSaleId,
            tokenId: offer.tokenId,
            seller: msg.sender,
            buyer: offer.buyer,
            price: price,
            soldAt: block.timestamp
        });

        tokenSales[offer.tokenId].push(newSaleId);
        emit OfferAccepted(offerId, offer.tokenId, msg.sender, offer.buyer, price);
    }

    function cancelOffer(uint256 offerId) external nonReentrant {
        require(offers[offerId].active, "Offer not active");
        require(offers[offerId].buyer == msg.sender, "Not your offer");
        uint256 amount = offers[offerId].price;
        offers[offerId].active = false;
        _safeTransferETH(msg.sender, amount);
        emit OfferCancelled(offerId, offers[offerId].tokenId, msg.sender);
    }

    function getActiveListingsForToken(uint256 tokenId) public view returns (Listing[] memory) {
        uint256[] storage ids = tokenListings[tokenId];
        uint256 activeCount = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            if (listings[ids[i]].active) activeCount++;
        }
        Listing[] memory result = new Listing[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            if (listings[ids[i]].active) {
                result[index] = listings[ids[i]];
                index++;
            }
        }
        return result;
    }

    function getActiveOffersForToken(uint256 tokenId) public view returns (Offer[] memory) {
        uint256[] storage ids = tokenOffers[tokenId];
        uint256 activeCount = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            if (offers[ids[i]].active && block.timestamp <= offers[ids[i]].expiresAt) activeCount++;
        }
        Offer[] memory result = new Offer[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < ids.length; i++) {
            if (offers[ids[i]].active && block.timestamp <= offers[ids[i]].expiresAt) {
                result[index] = offers[ids[i]];
                index++;
            }
        }
        return result;
    }

    function getListingsBySeller(address seller) public view returns (uint256[] memory) {
        return sellerListings[seller];
    }

    function getSaleHistory(uint256 tokenId) public view returns (Sale[] memory) {
        uint256[] storage ids = tokenSales[tokenId];
        Sale[] memory result = new Sale[](ids.length);
        for (uint256 i = 0; i < ids.length; i++) {
            result[i] = sales[ids[i]];
        }
        return result;
    }

    function updateMarketplaceFee(uint256 _newFee) external {
        require(msg.sender == feeRecipient, "Only fee recipient");
        require(_newFee <= 1000, "Fee cannot exceed 10%");
        marketplaceFee = _newFee;
    }

    function updateFeeRecipient(address _newRecipient) external {
        require(msg.sender == feeRecipient, "Only fee recipient");
        require(_newRecipient != address(0), "Invalid address");
        feeRecipient = _newRecipient;
    }
}
