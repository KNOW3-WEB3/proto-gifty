
import { ethers } from 'ethers';
import { getNFTCardContract } from './core/contractProvider';
import { getCardDetails } from './cardManagement';
import type { ListingDetails } from '@/types/contracts';

/**
 * Lista um cartão NFT para venda no marketplace
 */
export const listCardForSale = async (tokenId: number, price: number): Promise<void> => {
  try {
    const contract = await getNFTCardContract();
    const tx = await contract.listCard(tokenId, price);
    await tx.wait();
  } catch (error) {
    console.error("Erro ao listar cartão para venda:", error);
    throw error;
  }
};

/**
 * Cancela a listagem de um cartão NFT no marketplace
 */
export const cancelCardListing = async (tokenId: number): Promise<void> => {
  try {
    const contract = await getNFTCardContract();
    const tx = await contract.cancelListing(tokenId);
    await tx.wait();
  } catch (error) {
    console.error("Erro ao cancelar listagem do cartão:", error);
    throw error;
  }
};

/**
 * Compra um cartão NFT listado no marketplace
 */
export const purchaseCard = async (tokenId: number, price: number): Promise<void> => {
  try {
    const contract = await getNFTCardContract();
    const tx = await contract.purchaseCard(tokenId, {
      value: ethers.parseEther(price.toString())
    });
    await tx.wait();
  } catch (error) {
    console.error("Erro ao comprar cartão:", error);
    throw error;
  }
};

/**
 * Obtém detalhes de uma listagem no marketplace
 */
export const getListingDetails = async (tokenId: number): Promise<ListingDetails> => {
  try {
    const contract = await getNFTCardContract();
    const result = await contract.getListingDetails(tokenId);
    
    // Desempacotar os valores explicitamente para resolver o problema de acesso
    const [price, isListed, seller] = result;
    
    return {
      price: Number(ethers.formatEther(price)),
      isListed: isListed,
      seller: seller
    };
  } catch (error) {
    console.error("Erro ao obter detalhes da listagem:", error);
    throw error;
  }
};

/**
 * Obtém todas as listagens ativas no marketplace
 * Esta função é uma simplificação e pode não ser eficiente em produção
 */
export const getActiveListings = async (): Promise<{tokenId: number, price: number, seller: string}[]> => {
  try {
    const contract = await getNFTCardContract();
    
    // Consulta eventos de listagem
    // Nota: isto é uma simplificação. Em produção, deveria usar indexadores ou filtros mais eficientes
    const filter = contract.filters.CardListed();
    const events = await contract.queryFilter(filter);
    
    // Processamento dos eventos para obter listagens ativas
    const listings = [];
    for (const event of events) {
      const tokenId = Number(event.args.tokenId);
      try {
        const details = await getListingDetails(tokenId);
        if (details.isListed) {
          listings.push({
            tokenId,
            price: details.price,
            seller: details.seller
          });
        }
      } catch (error) {
        console.warn(`Erro ao processar listagem para token ${tokenId}:`, error);
      }
    }
    
    return listings;
  } catch (error) {
    console.error("Erro ao obter listagens ativas:", error);
    return [];
  }
};
