
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { createGiftCard, GIFT_CARD_CONTRACT_ADDRESS } from '@/services/polygon/giftCardService';
import { useWeb3 } from '@/contexts/Web3Context';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Gift, ExternalLink } from 'lucide-react';
import { toast } from "@/hooks/use-toast";

type FormValues = {
  recipient: string;
  balance: string;
  uri: string;
};

const GiftCardCreator = () => {
  const { isConnected, account, chainId } = useWeb3();
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [giftCardInfo, setGiftCardInfo] = useState<{
    id: number | null;
    txHash: string | null;
  } | null>(null);

  const isAmoy = chainId === 80002; // Amoy Testnet

  const onSubmit = async (data: FormValues) => {
    if (!isConnected) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para criar um cartão presente NFT.",
        variant: "destructive",
      });
      return;
    }

    if (!isAmoy) {
      toast({
        title: "Rede incorreta",
        description: "Conecte-se à rede Amoy (Polygon Testnet) para criar cartões presente.",
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Verificar se o endereço está no formato correto
      const addressPattern = /^0x[a-fA-F0-9]{40}$/;
      const recipientAddress = data.recipient;
      
      if (!addressPattern.test(recipientAddress)) {
        throw new Error("Endereço Ethereum inválido. Deve começar com '0x' seguido por 40 caracteres hexadecimais.");
      }
      
      console.log("=== CRIANDO NFT GIFT CARD ===");
      console.log("Smart Contract:", GIFT_CARD_CONTRACT_ADDRESS);
      console.log("Endereço do destinatário:", recipientAddress);
      console.log("Saldo inicial:", parseInt(data.balance));
      console.log("URI:", data.uri || `ipfs://giftcard/${Date.now()}`);
      
      // Chamar a função createGiftCard que interage com o smart contract CartaoPresenteNFT
      const result = await createGiftCard(
        recipientAddress,
        parseInt(data.balance),
        data.uri || `ipfs://giftcard/${Date.now()}`
      );
      
      console.log("Resultado da criação do NFT Gift Card:", result);
      
      if (result.tokenId !== null) {
        setGiftCardInfo({
          id: result.tokenId,
          txHash: result.transactionHash
        });
        toast({
          title: "NFT Gift Card criado!",
          description: `Cartão presente NFT #${result.tokenId} criado com sucesso na blockchain Amoy.`,
        });
        reset();
      } else {
        throw new Error("Falha ao criar o NFT Gift Card na blockchain");
      }
    } catch (error) {
      console.error("Erro ao criar NFT Gift Card:", error);
      toast({
        title: "Erro ao criar NFT Gift Card",
        description: `${error instanceof Error ? error.message : 'Erro desconhecido ao interagir com o smart contract'}`,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5" /> 
          Criar NFT Gift Card
        </CardTitle>
        <CardDescription>
          Crie um novo cartão presente NFT usando o smart contract CartaoPresenteNFT na blockchain Amoy
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        {!isConnected && (
          <Alert className="mb-4">
            <AlertDescription>
              Conecte sua carteira para criar NFT Gift Cards na blockchain.
            </AlertDescription>
          </Alert>
        )}

        {isConnected && !isAmoy && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>
              Conecte-se à rede Amoy (Polygon Testnet) para criar cartões presente NFT.
            </AlertDescription>
          </Alert>
        )}

        <form id="giftCardForm" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="recipient">Endereço do Destinatário</Label>
            <Input
              id="recipient"
              placeholder={account ? account : "Ex: 0x1234..."}
              defaultValue={account || ""}
              {...register("recipient", { 
                required: "Endereço do destinatário é obrigatório",
                pattern: {
                  value: /^0x[a-fA-F0-9]{40}$/,
                  message: "Endereço Ethereum inválido"
                }
              })}
            />
            {errors.recipient && <p className="text-sm text-red-500">{errors.recipient.message}</p>}
            <p className="text-xs text-muted-foreground">Endereço Ethereum completo com 42 caracteres (iniciando com 0x)</p>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="balance">Saldo Inicial</Label>
            <Input
              id="balance"
              type="number"
              placeholder="Ex: 100"
              {...register("balance", { 
                required: "Saldo inicial é obrigatório",
                min: { value: 1, message: "O saldo deve ser maior que zero" }
              })}
            />
            {errors.balance && <p className="text-sm text-red-500">{errors.balance.message}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="uri">URI dos Metadados (opcional)</Label>
            <Input
              id="uri"
              placeholder="Ex: ipfs://metadados/"
              {...register("uri")}
            />
            <p className="text-xs text-muted-foreground">URI para os metadados do cartão presente NFT</p>
          </div>
        </form>
      </CardContent>
      
      <CardFooter className="flex-col items-stretch gap-4">
        <Button 
          type="submit" 
          form="giftCardForm" 
          disabled={isSubmitting}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Criando NFT Gift Card na blockchain...
            </>
          ) : (
            "Criar NFT Gift Card"
          )}
        </Button>
        
        {giftCardInfo && giftCardInfo.id !== null && (
          <div className="bg-muted p-4 rounded-md border mt-2">
            <h3 className="font-medium text-lg mb-2">🎉 NFT Gift Card Criado!</h3>
            <p className="mb-1"><span className="font-bold">Token ID:</span> #{giftCardInfo.id}</p>
            <p className="mb-3 text-sm text-muted-foreground">Smart Contract: CartaoPresenteNFT</p>
            
            {giftCardInfo.txHash && (
              <div className="mt-3">
                <p className="text-sm font-medium mb-1">Links na Blockchain:</p>
                <a 
                  href={`https://amoy.polygonscan.com/tx/${giftCardInfo.txHash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center text-blue-600 hover:underline text-sm"
                >
                  <ExternalLink className="h-3 w-3 mr-1" /> Ver transação no PolygonScan
                </a>
                
                <a 
                  href={`https://amoy.polygonscan.com/token/${GIFT_CARD_CONTRACT_ADDRESS}?a=${giftCardInfo.id}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center text-blue-600 hover:underline text-sm mt-1"
                >
                  <ExternalLink className="h-3 w-3 mr-1" /> Ver NFT no PolygonScan
                </a>
              </div>
            )}
          </div>
        )}
      </CardFooter>
    </Card>
  );
};

export default GiftCardCreator;
