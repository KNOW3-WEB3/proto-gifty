
import { ethers } from 'ethers';

// ABI do contrato TradingCardNFT
const TRADING_CARD_ABI = [
  "function createCard(address to, string memory uri, uint256 attack, uint256 defense, uint256 health, uint256 mana, string memory rarity, string memory cardType, string[] memory abilities) public returns (uint256)",
  "function getCardStats(uint256 tokenId) public view returns (tuple(uint256 attack, uint256 defense, uint256 health, uint256 mana, string rarity, string cardType, string[] abilities))",
  "function updateCardStats(uint256 tokenId, uint256 attack, uint256 defense, uint256 health, uint256 mana) public",
  "function addAbility(uint256 tokenId, string memory ability) public",
  "function getTotalSupply() public view returns (uint256)",
  "function getRarityCount(string memory rarity) public view returns (uint256)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function tokenURI(uint256 tokenId) public view returns (string)"
];

// ⚠️ IMPORTANTE: Substitua pelo endereço real após o deploy
const TRADING_CARD_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";

interface CreateCardParams {
  to: string;
  name: string;
  description: string;
  image: string;
  attack: number;
  defense: number;
  health: number;
  mana: number;
  rarity: string;
  cardType: string;
  abilities: string[];
}

interface CardStats {
  attack: number;
  defense: number;
  health: number;
  mana: number;
  rarity: string;
  cardType: string;
  abilities: string[];
}

/**
 * Obtém uma instância do contrato TradingCardNFT
 */
const getTradingCardContract = async () => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  if (TRADING_CARD_CONTRACT_ADDRESS === "0x0000000000000000000000000000000000000000") {
    throw new Error(
      "Endereço do contrato TradingCardNFT não configurado. " +
      "Execute o deploy do contrato e atualize o endereço em tradingCardService.ts"
    );
  }
  
  return new ethers.Contract(TRADING_CARD_CONTRACT_ADDRESS, TRADING_CARD_ABI, signer);
};

/**
 * Cria metadados JSON para o NFT
 */
const createMetadata = (params: CreateCardParams): string => {
  const metadata = {
    name: params.name,
    description: params.description,
    image: params.image,
    attributes: [
      { trait_type: "Attack", value: params.attack },
      { trait_type: "Defense", value: params.defense },
      { trait_type: "Health", value: params.health },
      { trait_type: "Mana", value: params.mana },
      { trait_type: "Rarity", value: params.rarity },
      { trait_type: "Type", value: params.cardType },
      ...params.abilities.map((ability, index) => ({
        trait_type: `Ability ${index + 1}`,
        value: ability
      }))
    ]
  };
  
  // Converte para base64 URI
  return `data:application/json;base64,${btoa(JSON.stringify(metadata))}`;
};

/**
 * Cria um novo trading card NFT
 */
export const createTradingCard = async (params: CreateCardParams): Promise<number> => {
  try {
    const contract = await getTradingCardContract();
    const tokenURI = createMetadata(params);
    
    console.log('Criando trading card com parâmetros:', params);
    
    const tx = await contract.createCard(
      params.to,
      tokenURI,
      params.attack,
      params.defense,
      params.health,
      params.mana,
      params.rarity,
      params.cardType,
      params.abilities
    );
    
    console.log('Transação enviada:', tx.hash);
    const receipt = await tx.wait();
    console.log('Transação confirmada:', receipt);
    
    // Extrair o tokenId do evento CardCreated
    const cardCreatedEvent = receipt.logs.find(log => {
      try {
        const parsedLog = contract.interface.parseLog(log);
        return parsedLog.name === 'CardCreated';
      } catch {
        return false;
      }
    });
    
    if (cardCreatedEvent) {
      const parsedLog = contract.interface.parseLog(cardCreatedEvent);
      return Number(parsedLog.args.tokenId);
    }
    
    // Fallback: buscar pelo Transfer event
    const transferEvent = receipt.logs.find(log => {
      try {
        const parsedLog = contract.interface.parseLog(log);
        return parsedLog.name === 'Transfer';
      } catch {
        return false;
      }
    });
    
    if (transferEvent) {
      const parsedLog = contract.interface.parseLog(transferEvent);
      return Number(parsedLog.args.tokenId);
    }
    
    throw new Error("Não foi possível extrair o tokenId dos eventos");
    
  } catch (error) {
    console.error("Erro ao criar trading card:", error);
    throw error;
  }
};

/**
 * Obtém as estatísticas de um card
 */
export const getCardStats = async (tokenId: number): Promise<CardStats> => {
  try {
    const contract = await getTradingCardContract();
    const stats = await contract.getCardStats(tokenId);
    
    return {
      attack: Number(stats.attack),
      defense: Number(stats.defense),
      health: Number(stats.health),
      mana: Number(stats.mana),
      rarity: stats.rarity,
      cardType: stats.cardType,
      abilities: stats.abilities
    };
  } catch (error) {
    console.error("Erro ao obter estatísticas do card:", error);
    throw error;
  }
};

/**
 * Atualiza as estatísticas de um card
 */
export const updateCardStats = async (
  tokenId: number,
  attack: number,
  defense: number,
  health: number,
  mana: number
): Promise<void> => {
  try {
    const contract = await getTradingCardContract();
    const tx = await contract.updateCardStats(tokenId, attack, defense, health, mana);
    await tx.wait();
  } catch (error) {
    console.error("Erro ao atualizar estatísticas do card:", error);
    throw error;
  }
};

/**
 * Adiciona uma habilidade a um card
 */
export const addCardAbility = async (tokenId: number, ability: string): Promise<void> => {
  try {
    const contract = await getTradingCardContract();
    const tx = await contract.addAbility(tokenId, ability);
    await tx.wait();
  } catch (error) {
    console.error("Erro ao adicionar habilidade ao card:", error);
    throw error;
  }
};

/**
 * Obtém o proprietário de um card
 */
export const getCardOwner = async (tokenId: number): Promise<string> => {
  try {
    const contract = await getTradingCardContract();
    return await contract.ownerOf(tokenId);
  } catch (error) {
    console.error("Erro ao obter proprietário do card:", error);
    throw error;
  }
};

/**
 * Obtém o total de cards criados
 */
export const getTotalCards = async (): Promise<number> => {
  try {
    const contract = await getTradingCardContract();
    const total = await contract.getTotalSupply();
    return Number(total);
  } catch (error) {
    console.error("Erro ao obter total de cards:", error);
    throw error;
  }
};

/**
 * Obtém a contagem de cards por raridade
 */
export const getRarityCount = async (rarity: string): Promise<number> => {
  try {
    const contract = await getTradingCardContract();
    const count = await contract.getRarityCount(rarity);
    return Number(count);
  } catch (error) {
    console.error("Erro ao obter contagem de raridade:", error);
    throw error;
  }
};
