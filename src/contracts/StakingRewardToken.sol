
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract StakingRewardToken is ERC20, Ownable, ReentrancyGuard {
    // Mapping para contratos autorizados a mintar tokens (como o contrato de staking)
    mapping(address => bool) public authorizedMinters;
    
    // Taxa de inflação anual (em basis points, 500 = 5%)
    uint256 public inflationRate = 500; // 5% ao ano
    
    // Timestamp do último mint de inflação
    uint256 public lastInflationMint;
    
    // Supply máximo (100 milhões de tokens)
    uint256 public constant MAX_SUPPLY = 100_000_000 * 10**18;
    
    // Events
    event MinterAuthorized(address indexed minter, bool authorized);
    event InflationMinted(uint256 amount, uint256 timestamp);
    event RewardsPaid(address indexed recipient, uint256 amount);
    
    constructor() ERC20("StakingReward", "SREWARD") Ownable(msg.sender) {
        // Mint inicial de 10 milhões de tokens para o owner
        _mint(msg.sender, 10_000_000 * 10**18);
        lastInflationMint = block.timestamp;
    }
    
    /**
     * @dev Autoriza ou desautoriza um endereço para mintar tokens
     * @param minter Endereço a ser autorizado/desautorizado
     * @param authorized True para autorizar, false para desautorizar
     */
    function setAuthorizedMinter(address minter, bool authorized) external onlyOwner {
        authorizedMinters[minter] = authorized;
        emit MinterAuthorized(minter, authorized);
    }
    
    /**
     * @dev Minta tokens para um endereço específico (apenas minters autorizados)
     * @param to Endereço que receberá os tokens
     * @param amount Quantidade de tokens a serem mintados
     */
    function mint(address to, uint256 amount) external nonReentrant {
        require(authorizedMinters[msg.sender], "Not authorized to mint");
        require(totalSupply() + amount <= MAX_SUPPLY, "Would exceed max supply");
        
        _mint(to, amount);
        emit RewardsPaid(to, amount);
    }
    
    /**
     * @dev Minta tokens de inflação anual (apenas owner)
     */
    function mintInflation() external onlyOwner nonReentrant {
        require(block.timestamp >= lastInflationMint + 365 days, "Inflation already minted this year");
        
        uint256 currentSupply = totalSupply();
        uint256 inflationAmount = (currentSupply * inflationRate) / 10000;
        
        require(currentSupply + inflationAmount <= MAX_SUPPLY, "Would exceed max supply");
        
        _mint(msg.sender, inflationAmount);
        lastInflationMint = block.timestamp;
        
        emit InflationMinted(inflationAmount, block.timestamp);
    }
    
    /**
     * @dev Define a nova taxa de inflação (apenas owner)
     * @param newRate Nova taxa em basis points (500 = 5%)
     */
    function setInflationRate(uint256 newRate) external onlyOwner {
        require(newRate <= 1000, "Inflation rate too high"); // Máximo 10%
        inflationRate = newRate;
    }
    
    /**
     * @dev Queima tokens do próprio saldo
     * @param amount Quantidade de tokens a serem queimados
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }
    
    /**
     * @dev Retorna o tempo restante até a próxima inflação
     */
    function timeUntilNextInflation() external view returns (uint256) {
        uint256 nextInflationTime = lastInflationMint + 365 days;
        if (block.timestamp >= nextInflationTime) {
            return 0;
        }
        return nextInflationTime - block.timestamp;
    }
    
    /**
     * @dev Calcula a quantidade de inflação que pode ser mintada
     */
    function calculateInflationAmount() external view returns (uint256) {
        if (block.timestamp < lastInflationMint + 365 days) {
            return 0;
        }
        
        uint256 currentSupply = totalSupply();
        uint256 inflationAmount = (currentSupply * inflationRate) / 10000;
        
        if (currentSupply + inflationAmount > MAX_SUPPLY) {
            return MAX_SUPPLY - currentSupply;
        }
        
        return inflationAmount;
    }
}
