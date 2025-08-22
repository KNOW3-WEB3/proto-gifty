
import { ethers } from 'ethers';
import { getNFTCardContract } from './nftCardService';

// Card templates para facilitar a criação de cartões com propriedades predefinidas
export enum CardTemplate {
  STANDARD = 'standard',
  PREMIUM = 'premium',
  PLATINUM = 'platinum'
}

// Configurações dos templates de cartão
const CARD_TEMPLATES = {
  [CardTemplate.STANDARD]: {
    initialBalance: 1000,
    cardLimit: 3000,
    cardType: CardTemplate.STANDARD,
    baseURI: 'ipfs://QmNftsCardStandard/'
  },
  [CardTemplate.PREMIUM]: {
    initialBalance: 5000,
    cardLimit: 10000,
    cardType: CardTemplate.PREMIUM,
    baseURI: 'ipfs://QmNftsCardPremium/'
  },
  [CardTemplate.PLATINUM]: {
    initialBalance: 25000,
    cardLimit: 50000,
    cardType: CardTemplate.PLATINUM,
    baseURI: 'ipfs://QmNftsCardPlatinum/'
  }
};

// Interface para padronizar parâmetros de criação de cartão
interface CardCreationParams {
  to: string;
  initialBalance?: number;
  cardLimit?: number;
  customMetadata?: Record<string, any>;
}

/**
 * Factory para criação e gerenciamento de NFT Cards
 */
export class NFTCardFactory {
  /**
   * Cria um novo cartão NFT com base em um template
   */
  static async createCard(
    template: CardTemplate,
    params: CardCreationParams
  ): Promise<number> {
    const templateConfig = CARD_TEMPLATES[template];
    
    // Combinando configurações do template com parâmetros personalizados
    const initialBalance = params.initialBalance ?? templateConfig.initialBalance;
    const cardLimit = params.cardLimit ?? templateConfig.cardLimit;
    
    // Geração de metadados e URI do token
    const metadata = {
      name: `${template.charAt(0).toUpperCase() + template.slice(1)} Card`,
      description: `NFTPay ${template} payment card`,
      image: `${templateConfig.baseURI}${template}.png`,
      attributes: [
        { trait_type: 'Type', value: template },
        { trait_type: 'Initial Balance', value: initialBalance },
        { trait_type: 'Limit', value: cardLimit }
      ],
      ...params.customMetadata
    };
    
    // Encoder os metadados para JSON e Base64 para URI on-chain
    const metadataStr = JSON.stringify(metadata);
    const tokenURI = `data:application/json;base64,${btoa(metadataStr)}`;
    
    try {
      const contract = await getNFTCardContract();
      console.log('Minting card to address:', params.to);
      
      const tx = await contract.mintCard(
        params.to,
        initialBalance,
        cardLimit,
        templateConfig.cardType,
        tokenURI
      );
      
      console.log('Transaction submitted:', tx.hash);
      const receipt = await tx.wait();
      console.log('Transaction confirmed:', receipt);
      
      // Extract the tokenId from the emitted event
      const events = receipt.logs;
      let tokenId: number | undefined;
      
      // Looking for CardMinted event
      for (const log of events) {
        try {
          // Check if this log is for the CardMinted event
          if (log.topics && log.topics[0] === ethers.id("CardMinted(address,uint256,uint256,uint256,string)").slice(0, 66)) {
            console.log("Found CardMinted event, decoding...");
            const parsedLog = ethers.AbiCoder.defaultAbiCoder().decode(
              ["address", "uint256", "uint256", "uint256", "string"],
              log.data
            );
            tokenId = Number(parsedLog[1]); // tokenId is the second parameter
            console.log('Found token ID from CardMinted event:', tokenId);
            break;
          }
        } catch (error) {
          console.warn('Error parsing log as CardMinted event:', error);
          continue;
        }
      }
      
      // If we couldn't get the tokenId from CardMinted, try from Transfer (standard ERC-721)
      if (tokenId === undefined) {
        console.log("Looking for Transfer event...");
        for (const log of events) {
          try {
            if (log.topics && log.topics[0] === ethers.id("Transfer(address,address,uint256)").slice(0, 66)) {
              console.log("Found Transfer event");
              // In Transfer events, the tokenId is the third topic (index 3)
              if (log.topics.length >= 4) {
                tokenId = Number(BigInt(log.topics[3]));
                console.log('Found token ID from Transfer event:', tokenId);
                break;
              }
            }
          } catch (error) {
            console.warn('Error parsing log as Transfer event:', error);
            continue;
          }
        }
      }
      
      if (tokenId !== undefined) {
        return tokenId;
      }
      
      // If we couldn't extract the tokenId from events, we'll assume it's the first minted token
      console.warn("Couldn't extract token ID from events, returning 1 as a fallback");
      return 1;
    } catch (error) {
      console.error("Erro ao criar cartão NFT:", error);
      throw error;
    }
  }
  
  /**
   * Método para criar um lote de cartões NFT de um mesmo template
   */
  static async createBatch(
    template: CardTemplate,
    recipients: string[],
    baseParams?: Omit<CardCreationParams, 'to'>
  ): Promise<number[]> {
    const tokenIds: number[] = [];
    
    for (const recipient of recipients) {
      try {
        const tokenId = await this.createCard(template, {
          to: recipient,
          ...baseParams
        });
        tokenIds.push(tokenId);
      } catch (error) {
        console.error(`Erro ao criar cartão para ${recipient}:`, error);
        // Continuar com o próximo destinatário mesmo se houver erro
      }
    }
    
    return tokenIds;
  }
  
  /**
   * Cria um cartão Standard
   */
  static async createStandardCard(params: CardCreationParams): Promise<number> {
    return this.createCard(CardTemplate.STANDARD, params);
  }
  
  /**
   * Cria um cartão Premium
   */
  static async createPremiumCard(params: CardCreationParams): Promise<number> {
    return this.createCard(CardTemplate.PREMIUM, params);
  }
  
  /**
   * Cria um cartão Platinum
   */
  static async createPlatinumCard(params: CardCreationParams): Promise<number> {
    return this.createCard(CardTemplate.PLATINUM, params);
  }
}
