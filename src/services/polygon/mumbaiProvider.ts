
import { ethers } from 'ethers';
import { toast } from '@/components/ui/use-toast';
import { getContractAddresses } from '@/config/contractAddresses';

// Endereço da rede Amoy (Polygon testnet)
export const AMOY_CHAIN_ID = 80002;
export const AMOY_RPC_URL = "https://rpc-amoy.polygon.technology/";

// Endereços dos contratos - centralizados na configuração
export const CONTRACT_ADDRESSES = getContractAddresses(AMOY_CHAIN_ID);

export const amoyNetworkConfig = {
  chainId: `0x${AMOY_CHAIN_ID.toString(16)}`,
  chainName: 'Polygon Amoy Testnet',
  nativeCurrency: {
    name: 'MATIC',
    symbol: 'MATIC',
    decimals: 18
  },
  rpcUrls: [AMOY_RPC_URL],
  blockExplorerUrls: ['https://amoy.polygonscan.com/']
};

/**
 * Faz o switch da rede para Amoy
 */
export const switchToAmoy = async (): Promise<boolean> => {
  if (!window.ethereum) {
    toast({
      title: "Carteira não encontrada",
      description: "Por favor, instale a MetaMask para continuar.",
      variant: "destructive",
    });
    return false;
  }

  try {
    // Tenta mudar para a rede Amoy
    await window.ethereum.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: amoyNetworkConfig.chainId }],
    });
    return true;
  } catch (switchError: any) {
    // Código 4902 significa que a rede não está adicionada à carteira
    if (switchError.code === 4902) {
      try {
        // Adiciona a rede Amoy à carteira
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [amoyNetworkConfig],
        });
        return true;
      } catch (addError) {
        console.error('Erro ao adicionar rede Amoy:', addError);
        toast({
          title: "Erro ao adicionar rede",
          description: "Não foi possível adicionar a rede Amoy à sua carteira.",
          variant: "destructive",
        });
        return false;
      }
    }
    console.error('Erro ao mudar para rede Amoy:', switchError);
    toast({
      title: "Erro ao mudar de rede",
      description: "Não foi possível mudar para a rede Amoy.",
      variant: "destructive",
    });
    return false;
  }
};

/**
 * Retorna um provider para a rede Amoy
 */
export const getAmoyProvider = async (): Promise<ethers.BrowserProvider | null> => {
  if (!window.ethereum) {
    toast({
      title: "Carteira não encontrada",
      description: "Por favor, instale a MetaMask para continuar.",
      variant: "destructive",
    });
    return null;
  }

  const switched = await switchToAmoy();
  if (!switched) return null;

  return new ethers.BrowserProvider(window.ethereum);
};
