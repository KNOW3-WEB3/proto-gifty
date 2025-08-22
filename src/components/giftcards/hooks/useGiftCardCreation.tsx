
import { useState } from 'react';
import { createAdvancedGiftCard } from '@/services/polygon/giftCardService';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from "@/hooks/use-toast";
import { FormValues } from '../forms/GiftCardForm';

interface GiftCardInfo {
  id: number | null;
  txHash: string | null;
  category: string;
  validity: number;
}

export const useGiftCardCreation = () => {
  const { isConnected, account, chainId, connectWallet } = useWeb3();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [giftCardInfo, setGiftCardInfo] = useState<GiftCardInfo | null>(null);

  const isAmoy = chainId === 80002;

  const handleCreateNFT = async (data: FormValues) => {
    console.log("🎯 Iniciando processo de criação do NFT...");
    
    // Se não estiver conectado, tentar conectar primeiro
    if (!isConnected) {
      console.log("🔌 Carteira não conectada, tentando conectar...");
      try {
        await connectWallet();
        // Aguardar um momento para a conexão ser estabelecida
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // Verificar se a conexão foi bem-sucedida
        if (!account) {
          toast({
            title: "Conexão necessária",
            description: "Por favor, conecte sua carteira MetaMask e tente novamente.",
            variant: "destructive",
          });
          return;
        }
      } catch (error) {
        console.error("❌ Erro ao conectar carteira:", error);
        toast({
          title: "Erro de Conexão",
          description: "Não foi possível conectar à carteira. Verifique se a MetaMask está instalada.",
          variant: "destructive",
        });
        return;
      }
    }

    // Verificar se agora está conectado
    if (!isConnected || !account) {
      toast({
        title: "Carteira não conectada",
        description: "Por favor, conecte sua carteira MetaMask para continuar.",
        variant: "destructive",
      });
      return;
    }

    if (!isAmoy) {
      toast({
        title: "Rede incorreta",
        description: "Conecte-se à rede Amoy para criar cartões presente NFT.",
        variant: "destructive",
      });
      return;
    }
    
    // Proceder com a criação do NFT
    await createGiftCard(data);
  };

  const createGiftCard = async (data: FormValues) => {
    setIsSubmitting(true);
    
    try {
      const recipientAddress = data.recipient || account!;
      const validityDays = data.useCustomValidity ? parseInt(data.validityDays) : 365;
      
      console.log("=== CRIANDO CARTÃO PRESENTE AVANÇADO ===");
      console.log("Destinatário:", recipientAddress);
      console.log("Valor:", parseInt(data.value));
      console.log("Categoria:", data.category);
      console.log("Validade (dias):", validityDays);
      console.log("URI customizada:", data.customURI);
      
      const result = await createAdvancedGiftCard(
        recipientAddress,
        parseInt(data.value),
        data.category,
        validityDays,
        data.customURI || `ipfs://giftcard/${data.category}/${Date.now()}`
      );
      
      if (result.tokenId !== null) {
        setGiftCardInfo({
          id: result.tokenId,
          txHash: result.transactionHash,
          category: data.category,
          validity: validityDays
        });
        
        toast({
          title: "Cartão Presente NFT Criado!",
          description: `Cartão #${result.tokenId} da categoria ${data.category} criado com sucesso.`,
        });
      } else {
        throw new Error("Falha ao criar o cartão presente NFT");
      }
    } catch (error) {
      console.error("Erro ao criar cartão presente avançado:", error);
      toast({
        title: "Erro ao criar cartão presente",
        description: `${error instanceof Error ? error.message : 'Erro desconhecido'}`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isSubmitting,
    giftCardInfo,
    handleCreateNFT,
    isConnected,
    isAmoy,
    setGiftCardInfo
  };
};
