
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

contract TradingCardNFT is ERC721, ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIdCounter;

    struct CardStats {
        uint256 attack;
        uint256 defense;
        uint256 health;
        uint256 mana;
        string rarity; // common, uncommon, rare, epic, legendary
        string cardType; // character, creature, spell, artifact
        string[] abilities;
    }

    mapping(uint256 => CardStats) public cardStats;
    mapping(string => uint256) public rarityCount;
    
    // Events
    event CardCreated(uint256 indexed tokenId, address indexed creator, string rarity, string cardType);
    event CardTraded(uint256 indexed tokenId, address indexed from, address indexed to, uint256 price);

    constructor(address initialOwner) 
        ERC721("Trading Card NFT", "TCNFT") 
        Ownable(initialOwner)
    {}

    function createCard(
        address to,
        string memory uri,
        uint256 attack,
        uint256 defense,
        uint256 health,
        uint256 mana,
        string memory rarity,
        string memory cardType,
        string[] memory abilities
    ) public returns (uint256) {
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        cardStats[tokenId] = CardStats({
            attack: attack,
            defense: defense,
            health: health,
            mana: mana,
            rarity: rarity,
            cardType: cardType,
            abilities: abilities
        });
        
        rarityCount[rarity]++;
        
        emit CardCreated(tokenId, to, rarity, cardType);
        return tokenId;
    }

    function getCardStats(uint256 tokenId) public view returns (CardStats memory) {
        require(_exists(tokenId), "Card does not exist");
        return cardStats[tokenId];
    }

    function getCardAbilities(uint256 tokenId) public view returns (string[] memory) {
        require(_exists(tokenId), "Card does not exist");
        return cardStats[tokenId].abilities;
    }

    function updateCardStats(
        uint256 tokenId,
        uint256 attack,
        uint256 defense,
        uint256 health,
        uint256 mana
    ) public {
        require(ownerOf(tokenId) == msg.sender, "Not the owner of this card");
        
        cardStats[tokenId].attack = attack;
        cardStats[tokenId].defense = defense;
        cardStats[tokenId].health = health;
        cardStats[tokenId].mana = mana;
    }

    function addAbility(uint256 tokenId, string memory ability) public {
        require(ownerOf(tokenId) == msg.sender, "Not the owner of this card");
        cardStats[tokenId].abilities.push(ability);
    }

    function getTotalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }

    function getRarityCount(string memory rarity) public view returns (uint256) {
        return rarityCount[rarity];
    }

    // Override functions required by Solidity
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
