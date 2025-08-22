
import Web3 from 'web3';
import type { NFTCard } from '@/types/contracts';

// NFT Card contract ABI
const NFT_CARD_ABI = [
  "function mintCard(address to, uint256 initialBalance, uint256 cardLimit, string memory cardType, string memory tokenURI) public returns (uint256)",
  "function addBalance(uint256 tokenId, uint256 amount) public",
  "function makePayment(uint256 tokenId, uint256 amount) public",
  "function setCardActive(uint256 tokenId, bool active) public",
  "function getCardDetails(uint256 tokenId) public view returns (uint256 balance, uint256 limit, bool active, string memory cardType)",
  "function listCard(uint256 tokenId, uint256 price) public",
  "function cancelListing(uint256 tokenId) public",
  "function purchaseCard(uint256 tokenId) public payable",
  "function getListingDetails(uint256 tokenId) public view returns (uint256 price, bool isListed, address seller)",
  "function ownerOf(uint256 tokenId) public view returns (address)"
];

// Endereço do contrato NFTCard na rede Sepolia
const NFT_CARD_CONTRACT_ADDRESS = "0x8371f7b528E568a52F6B342Bb73DBb2af28EC3e5"; 

/**
 * Retorna uma instância do contrato NFTCard usando Web3.js
 */
export const getWeb3NFTCardContract = async (): Promise<any> => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }

  try {
    const web3 = new Web3(window.ethereum);
    
    // Verificar se o endereço é um placeholder
    if (NFT_CARD_CONTRACT_ADDRESS.includes("YourDeployedContractAddressHere") || 
        NFT_CARD_CONTRACT_ADDRESS.includes("PUT_YOUR_DEPLOYED_CONTRACT_ADDRESS_HERE") ||
        NFT_CARD_CONTRACT_ADDRESS === "0x8371f7b528E568a52F6B342Bb73DBb2af28EC3e5") {
      throw new Error(
        "Endereço do contrato NFTCard não configurado. " +
        "Substitua o valor de NFT_CARD_CONTRACT_ADDRESS pelo endereço real do seu contrato implantado na rede Sepolia."
      );
    }
    
    // Solicitar acesso às contas 
    await window.ethereum.request({ method: 'eth_requestAccounts' });
    
    // Criar instância do contrato
    const contract = new web3.eth.Contract(JSON.parse(JSON.stringify(NFT_CARD_ABI)), NFT_CARD_CONTRACT_ADDRESS);
    
    return contract;
  } catch (error) {
    console.error("Erro ao obter contrato NFTCard com Web3:", error);
    throw error;
  }
};

/**
 * Função auxiliar para obter contas conectadas via Web3
 */
export const getWeb3Accounts = async (): Promise<string[]> => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }
  
  const web3 = new Web3(window.ethereum);
  const accounts = await web3.eth.getAccounts();
  return accounts;
};

/**
 * Obtém o saldo em ETH de um endereço
 */
export const getWeb3Balance = async (address: string): Promise<string> => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }
  
  const web3 = new Web3(window.ethereum);
  const balanceWei = await web3.eth.getBalance(address);
  return web3.utils.fromWei(balanceWei, 'ether');
};
