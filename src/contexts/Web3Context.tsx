
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ethers } from 'ethers';
import { toast } from '@/hooks/use-toast';

interface Web3ContextType {
  account: string | null;
  chainId: number | null;
  balance: string | null;
  isConnected: boolean;
  isConnecting: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
}

const Web3Context = createContext<Web3ContextType | undefined>(undefined);

export const Web3Provider = ({ children }: { children: ReactNode }) => {
  const [account, setAccount] = useState<string | null>(null);
  const [chainId, setChainId] = useState<number | null>(null);
  const [balance, setBalance] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      toast({
        title: "MetaMask não encontrada",
        description: "Por favor, instale a MetaMask para continuar.",
        variant: "destructive",
      });
      return;
    }

    // Se já está conectado, não tentar conectar novamente
    if (account) {
      console.log("🔗 Carteira já conectada:", account);
      return;
    }

    try {
      setIsConnecting(true);
      console.log("🚀 Iniciando conexão com MetaMask...");
      
      // Solicitando acesso à conta do usuário
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      
      if (accounts.length === 0) {
        throw new Error("Nenhuma conta foi selecionada");
      }
      
      // Obtendo informações da conta
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();
      const accountBalance = await provider.getBalance(address);
      
      // Atualizando o estado
      setAccount(address);
      setChainId(Number(network.chainId));
      setBalance(ethers.formatEther(accountBalance));
      
      // Salvando no localStorage
      localStorage.setItem('isWalletConnected', 'true');
      
      console.log("✅ Carteira conectada com sucesso:", address);
      toast({
        title: "Carteira conectada",
        description: `Conectado como ${address.substring(0, 6)}...${address.substring(38)}`,
      });
    } catch (error: any) {
      console.error("❌ Erro ao conectar carteira:", error);
      
      let errorMessage = "Não foi possível conectar à sua carteira.";
      if (error.code === 4001) {
        errorMessage = "Conexão rejeitada pelo usuário.";
      } else if (error.code === -32002) {
        errorMessage = "Solicitação de conexão já pendente. Verifique a MetaMask.";
      }
      
      toast({
        title: "Falha ao conectar",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectWallet = () => {
    setAccount(null);
    setChainId(null);
    setBalance(null);
    localStorage.removeItem('isWalletConnected');
    toast({
      title: "Carteira desconectada",
      description: "Você foi desconectado com sucesso.",
    });
  };

  // Reconectar se o usuário já estava conectado anteriormente
  useEffect(() => {
    const checkConnection = async () => {
      const isWalletConnected = localStorage.getItem('isWalletConnected') === 'true';
      if (isWalletConnected && window.ethereum && !account) {
        try {
          const provider = new ethers.BrowserProvider(window.ethereum);
          const accounts = await provider.listAccounts();
          if (accounts.length > 0) {
            await connectWallet();
          } else {
            localStorage.removeItem('isWalletConnected');
          }
        } catch (error) {
          console.log("Não foi possível reconectar automaticamente");
          localStorage.removeItem('isWalletConnected');
        }
      }
    };

    checkConnection();
  }, []);

  // Lidar com eventos da carteira (mudança de conta, rede, etc.)
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = (accounts: string[]) => {
      console.log("🔄 Contas alteradas:", accounts);
      if (accounts.length === 0) {
        disconnectWallet();
      } else if (accounts[0] !== account) {
        // Atualizar para a nova conta
        setAccount(accounts[0]);
        localStorage.setItem('isWalletConnected', 'true');
      }
    };

    const handleChainChanged = (chainId: string) => {
      console.log("🌐 Rede alterada:", chainId);
      setChainId(parseInt(chainId, 16));
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, [account]);

  return (
    <Web3Context.Provider
      value={{
        account,
        chainId,
        balance,
        isConnected: !!account,
        isConnecting,
        connectWallet,
        disconnectWallet,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = (): Web3ContextType => {
  const context = useContext(Web3Context);
  if (context === undefined) {
    throw new Error('useWeb3 must be used within a Web3Provider');
  }
  return context;
};
