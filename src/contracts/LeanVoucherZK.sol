
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";

// Interface para o verificador de prova ZK
interface IVerifier {
    function verifyProof(
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256[] calldata pubSignals
    ) external view returns (bool);
}

/**
 * @title LeanVoucherZK
 * @dev Contrato NFT para gift-cards com verificação ZK Proof
 */
contract LeanVoucherZK is ERC721, Ownable {
    using Counters for Counters.Counter;
    Counters.Counter private _tokenIds;
    
    // Verificador de prova ZK
    IVerifier public verifier;
    
    // Taxa de emissão (menor que 0.5%)
    uint256 public constant MINT_FEE_BPS = 40; // 0.4% fee (40 basis points)
    uint256 public constant BPS_DENOMINATOR = 10000;
    
    // Endereço para coleta de taxas
    address public feeCollector;
    
    // Saldo de cada token
    mapping(uint256 => uint256) public balance;
    
    // Status de uso
    mapping(uint256 => bool) public used;
    
    // Sistema de recompensas
    mapping(address => uint256) public rewardsBalance;
    uint256 public constant CASHBACK_RATE_BPS = 200; // 2% cashback (200 basis points)
    
    // Eventos
    event CardMinted(address indexed to, uint256 indexed tokenId, uint256 initialBalance);
    event CardRecharged(uint256 indexed tokenId, uint256 amount, uint256 newBalance);
    event CardRedeemed(uint256 indexed tokenId, uint256 amount, uint256 remainingBalance);
    event CashbackEarned(address indexed user, uint256 amount, uint256 newTotalBalance);
    event SettlementCompleted(address indexed merchant, uint256 amount);
    
    constructor(address _verifier) ERC721("LeanVoucherZK", "LVZK") Ownable(msg.sender) {
        verifier = IVerifier(_verifier);
        feeCollector = msg.sender;
    }
    
    /**
     * @dev Configura o endereço do verificador
     */
    function setVerifier(address _verifier) external onlyOwner {
        verifier = IVerifier(_verifier);
    }
    
    /**
     * @dev Configura o coletor de taxas
     */
    function setFeeCollector(address _feeCollector) external onlyOwner {
        feeCollector = _feeCollector;
    }
    
    /**
     * @dev Emite um novo voucher NFT
     * @param to Endereço que receberá o NFT
     * @param initialBalance Saldo inicial do voucher
     * @param uri URI dos metadados do NFT
     */
    function mint(address to, uint256 initialBalance, string memory uri) external payable returns (uint256) {
        // Calcula a taxa
        uint256 fee = (initialBalance * MINT_FEE_BPS) / BPS_DENOMINATOR;
        
        // Verifica pagamento da taxa
        require(msg.value >= fee, "Fee too low");
        
        // Incrementa contador de tokens
        _tokenIds.increment();
        uint256 newTokenId = _tokenIds.current();
        
        // Mint do NFT
        _safeMint(to, newTokenId);
        
        // Define o saldo inicial
        balance[newTokenId] = initialBalance;
        
        // Transfere a taxa para o coletor
        if (fee > 0) {
            payable(feeCollector).transfer(fee);
        }
        
        // Devolve o excesso de pagamento
        if (msg.value > fee) {
            payable(msg.sender).transfer(msg.value - fee);
        }
        
        // Emite evento
        emit CardMinted(to, newTokenId, initialBalance);
        
        return newTokenId;
    }
    
    /**
     * @dev Recarrega um voucher existente
     * @param tokenId ID do token a ser recarregado
     * @param amount Valor a ser adicionado
     */
    function recharge(uint256 tokenId, uint256 amount) external {
        require(_exists(tokenId), "Token doesn't exist");
        require(!used[tokenId], "Voucher already fully redeemed");
        
        // Adiciona ao saldo
        balance[tokenId] += amount;
        
        // Emite evento
        emit CardRecharged(tokenId, amount, balance[tokenId]);
    }
    
    /**
     * @dev Resgata um voucher com verificação ZK
     * @param tokenId ID do token a ser resgatado
     * @param a Parte da prova ZK
     * @param b Parte da prova ZK
     * @param c Parte da prova ZK
     * @param pubSignals Sinais públicos da prova ZK
     */
    function redeem(
        uint256 tokenId,
        uint256[2] calldata a,
        uint256[2][2] calldata b,
        uint256[2] calldata c,
        uint256[] calldata pubSignals
    ) external {
        require(ownerOf(tokenId) == msg.sender, "Not the owner");
        require(!used[tokenId], "Voucher used");
        
        // Verifica a prova ZK
        require(verifier.verifyProof(a, b, c, pubSignals), "ZK proof verification failed");
        
        // Extrai o valor a ser resgatado dos sinais públicos
        uint256 amount = pubSignals[1];
        
        // Verifica se há saldo suficiente
        require(amount <= balance[tokenId], "Insufficient balance");
        
        // Deduz do saldo
        balance[tokenId] -= amount;
        
        // Marca como totalmente utilizado se o saldo for zero
        if (balance[tokenId] == 0) {
            used[tokenId] = true;
        }
        
        // Adiciona cashback
        uint256 cashback = (amount * CASHBACK_RATE_BPS) / BPS_DENOMINATOR;
        if (cashback > 0) {
            rewardsBalance[msg.sender] += cashback;
            emit CashbackEarned(msg.sender, cashback, rewardsBalance[msg.sender]);
        }
        
        emit CardRedeemed(tokenId, amount, balance[tokenId]);
    }
    
    /**
     * @dev Liquida um pagamento para um comerciante instantaneamente
     * @param amount Valor a ser liquidado
     * @param merchant Endereço do comerciante
     */
    function settlePayment(uint256 amount, address merchant) external onlyOwner {
        // Em uma implementação real, isso faria interface com um sistema de stablecoin
        // Para simulação, apenas emitimos o evento
        emit SettlementCompleted(merchant, amount);
    }
    
    /**
     * @dev Obtém o saldo atual de um voucher
     * @param tokenId ID do token
     */
    function getBalance(uint256 tokenId) external view returns (uint256) {
        require(_exists(tokenId), "Token doesn't exist");
        return balance[tokenId];
    }
    
    /**
     * @dev Verifica se um voucher já foi totalmente utilizado
     * @param tokenId ID do token
     */
    function isUsed(uint256 tokenId) external view returns (bool) {
        require(_exists(tokenId), "Token doesn't exist");
        return used[tokenId];
    }
    
    /**
     * @dev Obtém o saldo de recompensas de um usuário
     * @param user Endereço do usuário
     */
    function getRewardsBalance(address user) external view returns (uint256) {
        return rewardsBalance[user];
    }
}
