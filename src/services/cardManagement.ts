
import { ethers } from 'ethers';
import { getNFTCardContract } from './core/contractProvider';
import type { CardDetails } from '@/types/contracts';

/**
 * Cria um novo cartão NFT
 */
export const createNFTCard = async (
  to: string,
  initialBalance: number,
  cardLimit: number,
  cardType: string,
  tokenURI: string
): Promise<number> => {
  try {
    const contract = await getNFTCardContract();
    const tx = await contract.mintCard(
      to,
      initialBalance,
      cardLimit,
      cardType,
      tokenURI
    );
    
    const receipt = await tx.wait();
    // Idealmente, extrair o tokenId do evento emitido
    return receipt;
  } catch (error) {
    console.error("Erro ao criar NFTCard:", error);
    throw error;
  }
};

/**
 * Adiciona saldo a um cartão NFT
 */
export const addCardBalance = async (tokenId: number, amount: number): Promise<void> => {
  try {
    const contract = await getNFTCardContract();
    const tx = await contract.addBalance(tokenId, amount);
    await tx.wait();
  } catch (error) {
    console.error("Erro ao adicionar saldo:", error);
    throw error;
  }
};

/**
 * Realiza um pagamento com o cartão NFT
 */
export const makeCardPayment = async (tokenId: number, amount: number): Promise<void> => {
  try {
    const contract = await getNFTCardContract();
    const tx = await contract.makePayment(tokenId, amount);
    await tx.wait();
  } catch (error) {
    console.error("Erro ao realizar pagamento:", error);
    throw error;
  }
};

/**
 * Ativa ou desativa um cartão NFT
 */
export const setCardActiveStatus = async (tokenId: number, active: boolean): Promise<void> => {
  try {
    const contract = await getNFTCardContract();
    const tx = await contract.setCardActive(tokenId, active);
    await tx.wait();
  } catch (error) {
    console.error("Erro ao alterar status do cartão:", error);
    throw error;
  }
};

/**
 * Obtém detalhes de um cartão NFT
 */
export const getCardDetails = async (tokenId: number): Promise<CardDetails> => {
  try {
    const contract = await getNFTCardContract();
    const result = await contract.getCardDetails(tokenId);
    
    // Desempacotar os valores explicitamente para resolver o problema de acesso
    const [balance, limit, active, cardType] = result;
    
    return {
      balance: Number(balance),
      limit: Number(limit),
      active: active,
      cardType: cardType
    };
  } catch (error) {
    console.error("Erro ao obter detalhes do cartão:", error);
    throw error;
  }
};

/**
 * Verifica se o usuário é o proprietário de um cartão NFT
 */
export const isCardOwner = async (tokenId: number, address: string): Promise<boolean> => {
  try {
    const contract = await getNFTCardContract();
    const owner = await contract.ownerOf(tokenId);
    return owner.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error("Erro ao verificar proprietário do cartão:", error);
    return false;
  }
};

/**
 * Obtém todos os cartões NFT de um usuário
 * Esta função é uma simplificação e pode não ser eficiente em produção
 */
export const getUserCards = async (address: string): Promise<number[]> => {
  try {
    const contract = await getNFTCardContract();
    
    // Consulta eventos de transferência para o endereço
    // Nota: isto é uma simplificação. Em produção, deveria usar indexadores ou filtros mais eficientes
    const filter = contract.filters.Transfer(null, address);
    const events = await contract.queryFilter(filter);
    
    // Extrai os tokenIds dos eventos
    const tokenIds = events.map(event => Number(event.args.tokenId));
    
    // Filtra para manter apenas os tokens que ainda pertencem ao usuário
    const ownedTokens = [];
    for (const tokenId of tokenIds) {
      try {
        const owner = await contract.ownerOf(tokenId);
        if (owner.toLowerCase() === address.toLowerCase()) {
          ownedTokens.push(tokenId);
        }
      } catch (error) {
        // Token pode não existir mais ou ter sido transferido
        console.warn(`Token ${tokenId} não encontrado ou não pertence mais ao usuário`);
      }
    }
    
    return ownedTokens;
  } catch (error) {
    console.error("Erro ao obter cartões do usuário:", error);
    return [];
  }
};
