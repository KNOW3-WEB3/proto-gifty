
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

/**
 * @title NFTCard
 * @dev Contrato para criar NFTs que representam cartões pré-pagos
 */
contract NFTCard is ERC721URIStorage, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;

    // Estrutura para armazenar informações do cartão
    struct Card {
        uint256 balance;
        uint256 limit;
        bool active;
        string cardType; // "standard", "premium", "platinum"
    }

    // Estrutura para armazenar informações de listagem no marketplace
    struct Listing {
        uint256 price;
        bool isListed;
        address seller;
    }

    // Mapeamento de tokenId para Card
    mapping(uint256 => Card) public cards;
    
    // Mapeamento de tokenId para Listing
    mapping(uint256 => Listing) public listings;
    
    // Eventos
    event CardMinted(address to, uint256 tokenId, uint256 balance, uint256 limit, string cardType);
    event BalanceAdded(uint256 tokenId, uint256 amount, uint256 newBalance);
    event PaymentMade(uint256 tokenId, uint256 amount, uint256 newBalance);
    event CardActivated(uint256 tokenId, bool active);
    event CardListed(uint256 tokenId, uint256 price, address seller);
    event CardPurchased(uint256 tokenId, address buyer, address seller, uint256 price);
    event ListingCancelled(uint256 tokenId);

    constructor() ERC721("NFT Payment Card", "NFTCARD") Ownable(msg.sender) {}

    /**
     * @dev Mint de um novo cartão NFT
     * @param to Endereço que receberá o NFT
     * @param initialBalance Saldo inicial do cartão
     * @param cardLimit Limite do cartão
     * @param cardType Tipo do cartão (standard, premium, platinum)
     * @param tokenURI URI dos metadados do NFT
     */
    function mintCard(
        address to,
        uint256 initialBalance,
        uint256 cardLimit,
        string memory cardType,
        string memory tokenURI
    ) public onlyOwner returns (uint256) {
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();

        // Mint do NFT para o endereço
        _mint(to, newTokenId);
        _setTokenURI(newTokenId, tokenURI);

        // Configura o cartão
        cards[newTokenId] = Card({
            balance: initialBalance,
            limit: cardLimit,
            active: true,
            cardType: cardType
        });

        emit CardMinted(to, newTokenId, initialBalance, cardLimit, cardType);
        return newTokenId;
    }

    /**
     * @dev Adicionar saldo a um cartão
     * @param tokenId ID do NFT do cartão
     * @param amount Valor a ser adicionado
     */
    function addBalance(uint256 tokenId, uint256 amount) public {
        require(_isApprovedOrOwner(msg.sender, tokenId), "Caller is not owner nor approved");
        require(cards[tokenId].active, "Card is not active");
        
        cards[tokenId].balance += amount;
        
        emit BalanceAdded(tokenId, amount, cards[tokenId].balance);
    }

    /**
     * @dev Fazer um pagamento utilizando o cartão
     * @param tokenId ID do NFT do cartão
     * @param amount Valor a ser pago
     */
    function makePayment(uint256 tokenId, uint256 amount) public {
        require(_isApprovedOrOwner(msg.sender, tokenId), "Caller is not owner nor approved");
        require(cards[tokenId].active, "Card is not active");
        require(cards[tokenId].balance >= amount, "Insufficient balance");
        
        cards[tokenId].balance -= amount;
        
        emit PaymentMade(tokenId, amount, cards[tokenId].balance);
    }

    /**
     * @dev Ativar ou desativar um cartão
     * @param tokenId ID do NFT do cartão
     * @param active Estado de ativação do cartão
     */
    function setCardActive(uint256 tokenId, bool active) public {
        require(_isApprovedOrOwner(msg.sender, tokenId), "Caller is not owner nor approved");
        
        cards[tokenId].active = active;
        
        emit CardActivated(tokenId, active);
    }

    /**
     * @dev Obter informações do cartão
     * @param tokenId ID do NFT do cartão
     */
    function getCardDetails(uint256 tokenId) public view returns (
        uint256 balance,
        uint256 limit,
        bool active,
        string memory cardType
    ) {
        Card memory card = cards[tokenId];
        return (card.balance, card.limit, card.active, card.cardType);
    }
    
    /**
     * @dev Listar um cartão para venda no marketplace
     * @param tokenId ID do NFT do cartão
     * @param price Preço de venda em wei
     */
    function listCard(uint256 tokenId, uint256 price) public {
        require(_isApprovedOrOwner(msg.sender, tokenId), "Caller is not owner nor approved");
        require(price > 0, "Price must be greater than zero");
        
        listings[tokenId] = Listing({
            price: price,
            isListed: true,
            seller: msg.sender
        });
        
        emit CardListed(tokenId, price, msg.sender);
    }
    
    /**
     * @dev Cancelar a listagem de um cartão
     * @param tokenId ID do NFT do cartão
     */
    function cancelListing(uint256 tokenId) public {
        require(listings[tokenId].seller == msg.sender, "Only seller can cancel listing");
        require(listings[tokenId].isListed, "Card is not listed");
        
        delete listings[tokenId];
        
        emit ListingCancelled(tokenId);
    }
    
    /**
     * @dev Comprar um cartão listado no marketplace
     * @param tokenId ID do NFT do cartão
     */
    function purchaseCard(uint256 tokenId) public payable {
        Listing memory listing = listings[tokenId];
        
        require(listing.isListed, "Card is not listed for sale");
        require(msg.value >= listing.price, "Insufficient funds sent");
        require(msg.sender != listing.seller, "Seller cannot buy their own card");
        
        address seller = listing.seller;
        uint256 price = listing.price;
        
        // Transferir o NFT para o comprador
        _transfer(seller, msg.sender, tokenId);
        
        // Remover a listagem
        delete listings[tokenId];
        
        // Transferir o valor para o vendedor
        payable(seller).transfer(price);
        
        // Devolver qualquer valor excedente ao comprador
        if (msg.value > price) {
            payable(msg.sender).transfer(msg.value - price);
        }
        
        emit CardPurchased(tokenId, msg.sender, seller, price);
    }
    
    /**
     * @dev Verificar se um cartão está listado e obter detalhes da listagem
     * @param tokenId ID do NFT do cartão
     */
    function getListingDetails(uint256 tokenId) public view returns (
        uint256 price,
        bool isListed,
        address seller
    ) {
        Listing memory listing = listings[tokenId];
        return (listing.price, listing.isListed, listing.seller);
    }
}
