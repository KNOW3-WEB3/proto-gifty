
import { ethers } from 'ethers';
import type { NFTCard } from '@/types/contracts';
import { getContractAddresses, ContractAddresses } from '@/config/contractAddresses';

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

// Classe para gerenciar configurações de contratos
export interface ContractConfig {
  address: string;
  abi: any[];
  name: string;
  deployed: boolean;
}

export class ContractProvider {
  private contracts: Map<string, ContractConfig> = new Map();
  private chainId: number;
  
  constructor(chainId: number = 80002) {
    this.chainId = chainId;
    this.initializeContracts();
  }
  
  private initializeContracts() {
    const addresses = getContractAddresses(this.chainId);
    
    // Registrar todos os contratos disponíveis
    this.registerContractsFromAddresses(addresses);
  }
  
  private registerContractsFromAddresses(addresses: ContractAddresses) {
    const nullAddress = "0x0000000000000000000000000000000000000000";
    
    Object.entries(addresses).forEach(([name, address]) => {
      this.contracts.set(name, {
        address,
        abi: this.getABIForContract(name),
        name,
        deployed: address !== nullAddress
      });
    });
  }
  
  private getABIForContract(name: string): any[] {
    // Retorna ABI baseado no nome do contrato
    switch (name) {
      case 'nftCard':
        return NFT_CARD_ABI;
      default:
        return []; // ABI será carregada conforme necessário
    }
  }
  
  registerContract(name: string, config: ContractConfig) {
    this.contracts.set(name, config);
  }
  
  getContract(name: string): ContractConfig | undefined {
    return this.contracts.get(name);
  }
  
  getAllContracts(): Map<string, ContractConfig> {
    return this.contracts;
  }
  
  getDeployedContracts(): Map<string, ContractConfig> {
    const deployed = new Map<string, ContractConfig>();
    
    this.contracts.forEach((config, name) => {
      if (config.deployed) {
        deployed.set(name, config);
      }
    });
    
    return deployed;
  }
  
  updateContractAddress(name: string, address: string) {
    const contract = this.contracts.get(name);
    if (contract) {
      const nullAddress = "0x0000000000000000000000000000000000000000";
      contract.address = address;
      contract.deployed = address !== nullAddress;
      this.contracts.set(name, contract);
    }
  }
  
  isContractDeployed(name: string): boolean {
    const contract = this.contracts.get(name);
    return contract ? contract.deployed : false;
  }
}

/**
 * Retorna uma instância do contrato NFTCard
 */
export const getNFTCardContract = async (signer?: ethers.Signer): Promise<NFTCard> => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const contractSigner = signer || await provider.getSigner();
    
    // Obter endereço do contrato a partir da configuração
    const addresses = getContractAddresses(80002); // Amoy
    const NFT_CARD_CONTRACT_ADDRESS = addresses.nftCard;
    
    console.log("Usando endereço de contrato:", NFT_CARD_CONTRACT_ADDRESS);
    
    // Verifica se o endereço do contrato é um placeholder
    const nullAddress = "0x0000000000000000000000000000000000000000";
    if (NFT_CARD_CONTRACT_ADDRESS === nullAddress) {
      throw new Error(
        "Endereço do contrato NFTCard não configurado. " +
        "Execute o deploy dos contratos primeiro usando: npm run deploy:all"
      );
    }
    
    const contract = new ethers.Contract(
      NFT_CARD_CONTRACT_ADDRESS,
      NFT_CARD_ABI,
      contractSigner
    );

    return contract as unknown as NFTCard;
  } catch (error) {
    console.error("Erro ao obter contrato NFTCard:", error);
    throw error;
  }
};
