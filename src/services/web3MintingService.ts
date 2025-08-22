
import { getWeb3NFTCardContract, getWeb3Accounts } from './core/web3Provider';
import Web3 from 'web3';

interface MintParams {
  to?: string;
  initialBalance: number;
  cardLimit: number;
  cardType: string;
  tokenURI: string;
}

/**
 * Cria um novo cartão NFT usando Web3.js
 * @param params Parâmetros para a criação do cartão
 * @returns O ID do token criado
 */
export const mintCardWithWeb3 = async (params: MintParams): Promise<number> => {
  try {
    const contract = await getWeb3NFTCardContract();
    const accounts = await getWeb3Accounts();
    
    if (accounts.length === 0) {
      throw new Error("Nenhuma conta conectada");
    }
    
    const from = accounts[0];
    const to = params.to || from;
    
    console.log('Minting card using Web3 to address:', to);
    console.log('Mint parameters:', params);
    
    // Chamar o método mintCard do contrato
    const tx = await contract.methods.mintCard(
      to,
      params.initialBalance,
      params.cardLimit,
      params.cardType,
      params.tokenURI
    ).send({ from });
    
    console.log('Mint transaction:', tx);
    
    // Extrair o tokenId do evento emitido
    // A abordagem pode variar dependendo de como seu contrato emite eventos
    if (tx.events && tx.events.CardMinted) {
      return Number(tx.events.CardMinted.returnValues.tokenId);
    } else if (tx.events && tx.events.Transfer) {
      return Number(tx.events.Transfer.returnValues.tokenId);
    }
    
    // Fallback se não conseguir extrair o tokenId dos eventos
    console.warn("Não foi possível extrair o tokenId dos eventos, retornando 1 como fallback");
    return 1;
  } catch (error) {
    console.error("Erro ao criar cartão NFT com Web3:", error);
    throw error;
  }
};

/**
 * Adiciona saldo a um cartão NFT usando Web3.js
 */
export const addCardBalanceWithWeb3 = async (tokenId: number, amount: number): Promise<void> => {
  try {
    const contract = await getWeb3NFTCardContract();
    const accounts = await getWeb3Accounts();
    
    if (accounts.length === 0) {
      throw new Error("Nenhuma conta conectada");
    }
    
    await contract.methods.addBalance(tokenId, amount).send({ from: accounts[0] });
  } catch (error) {
    console.error("Erro ao adicionar saldo com Web3:", error);
    throw error;
  }
};

/**
 * Realiza um pagamento com o cartão NFT usando Web3.js
 */
export const makeCardPaymentWithWeb3 = async (tokenId: number, amount: number): Promise<void> => {
  try {
    const contract = await getWeb3NFTCardContract();
    const accounts = await getWeb3Accounts();
    
    if (accounts.length === 0) {
      throw new Error("Nenhuma conta conectada");
    }
    
    await contract.methods.makePayment(tokenId, amount).send({ from: accounts[0] });
  } catch (error) {
    console.error("Erro ao realizar pagamento com Web3:", error);
    throw error;
  }
};
