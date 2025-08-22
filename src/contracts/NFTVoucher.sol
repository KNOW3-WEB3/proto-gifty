
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Enumerable.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title NFTVoucherRegistry
 * @dev Registry of approved voucher implementations
 */
contract NFTVoucherRegistry is Ownable {
    // Registered voucher implementations
    mapping(address => bool) public registeredVouchers;
    
    // Events
    event VoucherRegistered(address indexed voucher);
    event VoucherRevoked(address indexed voucher);
    
    constructor() Ownable(msg.sender) {}
    
    /**
     * @dev Register a new voucher implementation
     * @param voucher Address of the voucher contract
     */
    function registerVoucher(address voucher) external onlyOwner {
        registeredVouchers[voucher] = true;
        emit VoucherRegistered(voucher);
    }
    
    /**
     * @dev Check if a voucher implementation is registered
     * @param voucher Address to check
     * @return bool True if registered
     */
    function isRegistered(address voucher) external view returns (bool) {
        return registeredVouchers[voucher];
    }
    
    /**
     * @dev Revoke a voucher implementation
     * @param voucher Address to revoke
     */
    function revokeVoucher(address voucher) external onlyOwner {
        registeredVouchers[voucher] = false;
        emit VoucherRevoked(voucher);
    }
}

/**
 * @title NFTGenesisContract
 * @dev ERC721 contract for campaign management
 */
contract NFTGenesisContract is ERC721, ERC721Enumerable, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    
    // Token ID counter
    Counters.Counter private _tokenIdCounter;
    
    // Campaign metadata structure
    struct CampaignMetadata {
        string name;
        uint256 startTime;
        uint256 endTime;
        bool active;
        string baseURI;
        address creator;
    }
    
    // Mapping of campaign metadata
    mapping(uint256 => CampaignMetadata) public campaigns;
    
    // Events
    event CampaignCreated(uint256 indexed campaignId, address creator);
    event CampaignMetadataUpdated(uint256 indexed campaignId);
    
    constructor() ERC721("CampaignGenesis", "CMPG") Ownable(msg.sender) {}
    
    /**
     * @dev Create a new campaign
     * @param to Address to receive the campaign token
     * @return uint256 New token ID
     */
    function mint(address to) public returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        _safeMint(to, tokenId);
        return tokenId;
    }
    
    /**
     * @dev Set campaign metadata
     * @param tokenId Campaign token ID
     * @param data Campaign metadata
     */
    function setCampaignMetadata(uint256 tokenId, CampaignMetadata calldata data) external {
        require(ownerOf(tokenId) == msg.sender, "Not campaign owner");
        campaigns[tokenId] = data;
        emit CampaignMetadataUpdated(tokenId);
    }
    
    /**
     * @dev Get campaign metadata
     * @param tokenId Campaign token ID
     * @return CampaignMetadata Campaign data
     */
    function getCampaignMetadata(uint256 tokenId) external view returns (CampaignMetadata memory) {
        return campaigns[tokenId];
    }
    
    // Override required functions
    function _beforeTokenTransfer(address from, address to, uint256 tokenId, uint256 batchSize)
        internal
        override(ERC721, ERC721Enumerable)
    {
        super._beforeTokenTransfer(from, to, tokenId, batchSize);
    }

    function _burn(uint256 tokenId) internal override(ERC721, ERC721URIStorage) {
        super._burn(tokenId);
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
        override(ERC721, ERC721Enumerable, ERC721URIStorage)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}

/**
 * @title VoucherImplementation
 * @dev ERC721 contract for voucher management
 */
contract VoucherImplementation is ERC721, Ownable {
    using Counters for Counters.Counter;
    
    // Token ID counter
    Counters.Counter private _tokenIdCounter;
    
    // Voucher data structure
    struct VoucherData {
        uint256 campaignId;
        uint256 value;
        uint256 expiryDate;
        address issuer;
        string metadata;
    }
    
    // Mapping of voucher data
    mapping(uint256 => VoucherData) public vouchers;
    
    // Mapping of redeemed vouchers
    mapping(uint256 => bool) public redeemed;
    
    // Events
    event VoucherIssued(uint256 indexed tokenId, uint256 indexed campaignId, address recipient);
    event VoucherRedeemed(uint256 indexed tokenId, address redeemer);
    event VoucherTransferred(uint256 indexed tokenId, address from, address to);
    
    constructor() ERC721("NFTVoucher", "VOUCHR") Ownable(msg.sender) {}
    
    /**
     * @dev Mint a new voucher
     * @param to Recipient address
     * @param data Voucher data
     * @return uint256 Token ID
     */
    function mint(address to, VoucherData calldata data) external returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        _safeMint(to, tokenId);
        vouchers[tokenId] = data;
        emit VoucherIssued(tokenId, data.campaignId, to);
        return tokenId;
    }
    
    /**
     * @dev Redeem a voucher
     * @param tokenId Voucher token ID
     */
    function redeem(uint256 tokenId) external {
        require(isValid(tokenId), "Voucher is invalid or expired");
        require(!redeemed[tokenId], "Voucher already redeemed");
        
        redeemed[tokenId] = true;
        emit VoucherRedeemed(tokenId, _msgSender());
    }
    
    /**
     * @dev Check if voucher is valid
     * @param tokenId Voucher token ID
     * @return bool True if valid
     */
    function isValid(uint256 tokenId) public view returns (bool) {
        return (
            _exists(tokenId) && 
            !redeemed[tokenId] && 
            vouchers[tokenId].expiryDate > block.timestamp
        );
    }
    
    /**
     * @dev Transfer voucher to another address
     * @param tokenId Voucher token ID
     * @param to Recipient address
     */
    function transferVoucher(uint256 tokenId, address to) external {
        require(ownerOf(tokenId) == _msgSender(), "Not the owner");
        require(isValid(tokenId), "Voucher is invalid or expired");
        
        _transfer(_msgSender(), to, tokenId);
        emit VoucherTransferred(tokenId, _msgSender(), to);
    }
}

/**
 * @title ERC6551Account
 * @dev Token bound account implementation
 */
contract ERC6551Account {
    // Contract immutable values
    address public immutable implementation;
    uint256 public immutable chainId;
    address public immutable tokenContract;
    uint256 public immutable tokenId;
    
    /**
     * @dev Constructor
     * @param _implementation Implementation address
     * @param _chainId Chain ID
     * @param _tokenContract ERC721 contract address
     * @param _tokenId Token ID
     */
    constructor(
        address _implementation,
        uint256 _chainId,
        address _tokenContract,
        uint256 _tokenId
    ) {
        implementation = _implementation;
        chainId = _chainId;
        tokenContract = _tokenContract;
        tokenId = _tokenId;
    }
    
    /**
     * @dev Execute a transaction
     * @param to Target address
     * @param value Transaction value
     * @param data Transaction data
     * @return bytes Transaction result
     */
    function execute(
        address to,
        uint256 value,
        bytes calldata data
    ) external payable returns (bytes memory) {
        require(isValidSigner(msg.sender), "Not authorized");
        
        (bool success, bytes memory result) = to.call{value: value}(data);
        if (!success) {
            assembly {
                revert(add(result, 32), mload(result))
            }
        }
        
        return result;
    }
    
    /**
     * @dev Check if a signer is valid
     * @param signer Signer address
     * @return bool True if valid
     */
    function isValidSigner(address signer) public view returns (bool) {
        try IERC721(tokenContract).ownerOf(tokenId) returns (address owner) {
            return signer == owner;
        } catch {
            return false;
        }
    }
    
    // Support receiving Ether
    receive() external payable {}
}

// Interface for ERC721 token contract
interface IERC721 {
    function ownerOf(uint256 tokenId) external view returns (address);
}

/**
 * @title CampaignManager
 * @dev Contract for managing campaigns and voucher issuance
 */
contract CampaignManager is Ownable {
    // Campaign configuration structure
    struct CampaignConfig {
        string name;
        uint256 startTime;
        uint256 endTime;
        uint256 voucherValue;
        uint256 maxVouchers;
        string baseURI;
    }
    
    // Contract references
    NFTGenesisContract public genesisContract;
    VoucherImplementation public voucherImplementation;
    
    // Events
    event CampaignCreated(uint256 indexed campaignId, address creator);
    event VouchersBatchIssued(uint256 indexed campaignId, uint256 count);
    event CampaignPaused(uint256 indexed campaignId);
    
    /**
     * @dev Constructor
     * @param _genesisContract Genesis contract address
     * @param _voucherImplementation Voucher implementation address
     */
    constructor(
        address _genesisContract,
        address _voucherImplementation
    ) Ownable(msg.sender) {
        genesisContract = NFTGenesisContract(_genesisContract);
        voucherImplementation = VoucherImplementation(_voucherImplementation);
    }
    
    /**
     * @dev Create a new campaign
     * @param config Campaign configuration
     * @return uint256 Campaign ID
     */
    function createCampaign(CampaignConfig calldata config) external returns (uint256) {
        uint256 campaignId = genesisContract.mint(msg.sender);
        
        NFTGenesisContract.CampaignMetadata memory metadata = NFTGenesisContract.CampaignMetadata({
            name: config.name,
            startTime: config.startTime,
            endTime: config.endTime,
            active: true,
            baseURI: config.baseURI,
            creator: msg.sender
        });
        
        genesisContract.setCampaignMetadata(campaignId, metadata);
        
        emit CampaignCreated(campaignId, msg.sender);
        return campaignId;
    }
    
    /**
     * @dev Issue vouchers in batch
     * @param campaignId Campaign ID
     * @param recipients Recipient addresses
     */
    function issueBatchVouchers(
        uint256 campaignId,
        address[] calldata recipients
    ) external {
        require(
            genesisContract.ownerOf(campaignId) == msg.sender,
            "Not campaign owner"
        );
        
        NFTGenesisContract.CampaignMetadata memory campaign = 
            genesisContract.getCampaignMetadata(campaignId);
        require(campaign.active, "Campaign not active");
        
        for (uint i = 0; i < recipients.length; i++) {
            VoucherImplementation.VoucherData memory data = VoucherImplementation.VoucherData({
                campaignId: campaignId,
                value: 100, // Example value
                expiryDate: campaign.endTime,
                issuer: msg.sender,
                metadata: ""
            });
            
            voucherImplementation.mint(recipients[i], data);
        }
        
        emit VouchersBatchIssued(campaignId, recipients.length);
    }
    
    /**
     * @dev Pause a campaign
     * @param campaignId Campaign ID
     */
    function pauseCampaign(uint256 campaignId) external {
        require(
            genesisContract.ownerOf(campaignId) == msg.sender,
            "Not campaign owner"
        );
        
        NFTGenesisContract.CampaignMetadata memory campaign = 
            genesisContract.getCampaignMetadata(campaignId);
        campaign.active = false;
        
        genesisContract.setCampaignMetadata(campaignId, campaign);
        emit CampaignPaused(campaignId);
    }
    
    /**
     * @dev Get campaign statistics
     * @param campaignId Campaign ID
     * @return issuedVouchers Number of issued vouchers
     * @return redeemedVouchers Number of redeemed vouchers
     */
    function getCampaignStats(uint256 campaignId) 
        external 
        view 
        returns (uint256 issuedVouchers, uint256 redeemedVouchers) {
        // Implementation would count vouchers from events or state
        return (0, 0); // Placeholder
    }
}

/**
 * @title VoucherService
 * @dev Contract for voucher service operations
 */
contract VoucherService {
    // Voucher implementation reference
    VoucherImplementation public voucherImplementation;
    
    // Voucher event structure
    struct VoucherEvent {
        uint256 timestamp;
        address actor;
        string eventType;
    }
    
    // Events
    event VoucherRedeemed(uint256 indexed tokenId, address redeemer);
    
    /**
     * @dev Constructor
     * @param _voucherImplementation Voucher implementation address
     */
    constructor(address _voucherImplementation) {
        voucherImplementation = VoucherImplementation(_voucherImplementation);
    }
    
    /**
     * @dev Redeem a voucher
     * @param tokenId Voucher token ID
     */
    function redeemVoucher(uint256 tokenId) external {
        require(
            voucherImplementation.ownerOf(tokenId) == msg.sender,
            "Not voucher owner"
        );
        
        voucherImplementation.redeem(tokenId);
        
        // Additional business logic can be implemented here
        emit VoucherRedeemed(tokenId, msg.sender);
    }
    
    /**
     * @dev Verify a voucher's validity
     * @param tokenId Voucher token ID
     * @return isValid Whether the voucher is valid
     * @return value Voucher value
     * @return expiryDate Expiry date
     * @return issuer Issuer address
     */
    function verifyVoucher(uint256 tokenId) 
        external 
        view 
        returns (
            bool isValid,
            uint256 value,
            uint256 expiryDate,
            address issuer
        ) {
        isValid = voucherImplementation.isValid(tokenId);
        
        if (isValid) {
            VoucherImplementation.VoucherData memory data = voucherImplementation.vouchers(tokenId);
            return (true, data.value, data.expiryDate, data.issuer);
        }
        
        return (false, 0, 0, address(0));
    }
    
    /**
     * @dev Get voucher history
     * @param tokenId Voucher token ID
     * @return VoucherEvent[] Event history
     */
    function getVoucherHistory(uint256 tokenId) 
        external 
        view 
        returns (VoucherEvent[] memory) {
        // Implementation would retrieve events from storage or logs
        
        // Placeholder return
        VoucherEvent[] memory events = new VoucherEvent[](1);
        events[0] = VoucherEvent({
            timestamp: block.timestamp,
            actor: address(0),
            eventType: "Created"
        });
        
        return events;
    }
    
    /**
     * @dev Transfer voucher to another user
     * @param tokenId Voucher token ID
     * @param to Recipient address
     */
    function transferVoucher(uint256 tokenId, address to) external {
        require(
            voucherImplementation.ownerOf(tokenId) == msg.sender,
            "Not voucher owner"
        );
        
        voucherImplementation.transferVoucher(tokenId, to);
    }
}
