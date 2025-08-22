// Configuração centralizada de endereços de contratos
// Atualize estes endereços após o deploy

export interface ContractAddresses {
  // NFT Systems
  nftCard: string;
  tradingCardNFT: string;
  
  // Voucher Systems
  nftVoucherRegistry: string;
  nftGenesisContract: string;
  voucherImplementation: string;
  campaignManager: string;
  voucherService: string;
  cartaoPresenteNFT: string;
  
  // ZK Voucher System
  mockVerifier: string;
  leanVoucherZK: string;
  
  // Staking System
  stakingRewardToken: string;
  nftStaking: string;
  
  // Token Bound Accounts
  erc6551Account: string;
}

// Amoy Testnet (Polygon)
export const AMOY_CONTRACT_ADDRESSES: ContractAddresses = {
  // NFT Systems - Atualize após deploy
  nftCard: "0x0000000000000000000000000000000000000000",
  tradingCardNFT: "0x0000000000000000000000000000000000000000",
  
  // Voucher Systems - Atualize após deploy
  nftVoucherRegistry: "0x0000000000000000000000000000000000000000",
  nftGenesisContract: "0x0000000000000000000000000000000000000000",
  voucherImplementation: "0x0000000000000000000000000000000000000000",
  campaignManager: "0x0000000000000000000000000000000000000000",
  voucherService: "0x0000000000000000000000000000000000000000",
  cartaoPresenteNFT: "0x0000000000000000000000000000000000000000",
  
  // ZK Voucher System - Atualize após deploy
  mockVerifier: "0x0000000000000000000000000000000000000000",
  leanVoucherZK: "0x0000000000000000000000000000000000000000",
  
  // Staking System - Atualize após deploy
  stakingRewardToken: "0x0000000000000000000000000000000000000000",
  nftStaking: "0x0000000000000000000000000000000000000000",
  
  // Token Bound Accounts - Atualize após deploy
  erc6551Account: "0x0000000000000000000000000000000000000000",
};

// Sepolia Testnet (Ethereum)
export const SEPOLIA_CONTRACT_ADDRESSES: ContractAddresses = {
  // NFT Systems
  nftCard: "0x0000000000000000000000000000000000000000",
  tradingCardNFT: "0x0000000000000000000000000000000000000000",
  
  // Voucher Systems
  nftVoucherRegistry: "0x0000000000000000000000000000000000000000",
  nftGenesisContract: "0x0000000000000000000000000000000000000000",
  voucherImplementation: "0x0000000000000000000000000000000000000000",
  campaignManager: "0x0000000000000000000000000000000000000000",
  voucherService: "0x0000000000000000000000000000000000000000",
  cartaoPresenteNFT: "0x0000000000000000000000000000000000000000",
  
  // ZK Voucher System
  mockVerifier: "0x0000000000000000000000000000000000000000",
  leanVoucherZK: "0x0000000000000000000000000000000000000000",
  
  // Staking System
  stakingRewardToken: "0x0000000000000000000000000000000000000000",
  nftStaking: "0x0000000000000000000000000000000000000000",
  
  // Token Bound Accounts
  erc6551Account: "0x0000000000000000000000000000000000000000",
};

// Função para obter endereços baseado na chain
export function getContractAddresses(chainId: number): ContractAddresses {
  switch (chainId) {
    case 80002: // Amoy
      return AMOY_CONTRACT_ADDRESSES;
    case 11155111: // Sepolia
      return SEPOLIA_CONTRACT_ADDRESSES;
    default:
      console.warn(`Chain ID ${chainId} não suportado, usando Amoy como padrão`);
      return AMOY_CONTRACT_ADDRESSES;
  }
}

// Função para verificar se os contratos estão deployados
export function areContractsDeployed(addresses: ContractAddresses): boolean {
  const nullAddress = "0x0000000000000000000000000000000000000000";
  
  return Object.values(addresses).some(address => address !== nullAddress);
}

// Função para obter apenas os contratos deployados
export function getDeployedContracts(addresses: ContractAddresses): Partial<ContractAddresses> {
  const nullAddress = "0x0000000000000000000000000000000000000000";
  const deployed: Partial<ContractAddresses> = {};
  
  Object.entries(addresses).forEach(([key, value]) => {
    if (value !== nullAddress) {
      (deployed as any)[key] = value;
    }
  });
  
  return deployed;
}