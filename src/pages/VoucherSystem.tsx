
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import GiftCardCreator from '@/components/giftcards/GiftCardCreator';
import AdvancedGiftCardCreator from '@/components/giftcards/AdvancedGiftCardCreator';
import GiftCardManager from '@/components/giftcards/GiftCardManager';
import UserGiftCards from '@/components/giftcards/UserGiftCards';
import { useWeb3 } from '@/contexts/Web3Context';
import ConnectWallet from '@/components/ConnectWallet';
import { Shield, AlertTriangle, Gift, ExternalLink, Sparkles, Settings, CreditCard } from 'lucide-react';
import { GIFT_CARD_CONTRACT_ADDRESS } from '@/services/polygon/giftCardService';

const VoucherSystem = () => {
  const { isConnected, chainId } = useWeb3();
  const [activeTab, setActiveTab] = useState('cards');
  
  // Handle URL parameters for tab navigation
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tab = urlParams.get('tab');
    if (tab && ['cards', 'advanced', 'basic', 'manage'].includes(tab)) {
      setActiveTab(tab);
    }
  }, []);
  
  const isAmoy = chainId === 80002;
  const contractAddress = typeof GIFT_CARD_CONTRACT_ADDRESS === 'string' ? GIFT_CARD_CONTRACT_ADDRESS : '';
  const isValidContractAddress = contractAddress.startsWith('0x') && contractAddress.length === 42;
  
  const formatAddress = (address: string) => {
    if (!address || address.length < 10) return address;
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };
  
  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <header className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Gift className="h-8 w-8" />
              Sistema de Gift Cards NFT
            </h1>
            <p className="text-muted-foreground mt-2">
              Sistema completo ERC721 com categorias, validade, metadados atualizáveis e transferências com taxa
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            <ConnectWallet size="lg" />
          </div>
        </div>
        
        {isValidContractAddress && (
          <div className="flex items-center gap-4 text-sm">
            <a 
              href={`https://amoy.polygonscan.com/address/${contractAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-blue-600 hover:underline"
            >
              <ExternalLink className="h-3 w-3 mr-1" /> 
              Contrato: {formatAddress(contractAddress)}
            </a>
            <span className="text-muted-foreground">•</span>
            <span className="text-green-600 font-medium">ERC721 Avançado</span>
          </div>
        )}
      </header>
      
      {!isConnected && (
        <Card className="mb-6 border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-blue-800">
              <Shield className="h-5 w-5" />
              Conecte sua carteira
            </CardTitle>
          </CardHeader>
          <CardContent>
            <CardDescription className="text-blue-700 mb-4">
              Para interagir com o sistema de gift cards na rede Amoy, conecte sua carteira.
            </CardDescription>
            <ConnectWallet variant="default" size="lg" className="w-full sm:w-auto" />
          </CardContent>
        </Card>
      )}
      
      {isConnected && !isAmoy && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Rede Incorreta</AlertTitle>
          <AlertDescription>
            Conecte-se à rede Amoy (Polygon Testnet) para usar este sistema.
          </AlertDescription>
        </Alert>
      )}
      
      {!isValidContractAddress && (
        <Alert className="mb-6">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Contrato Não Configurado</AlertTitle>
          <AlertDescription>
            O contrato de Gift Card NFT não foi configurado. 
            Implante o contrato na rede Amoy e atualize o endereço no arquivo src/services/polygon/giftCardService.ts.
          </AlertDescription>
        </Alert>
      )}
      
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="cards" className="flex items-center gap-2">
            <CreditCard className="h-4 w-4" />
            Meus Cards
          </TabsTrigger>
          <TabsTrigger value="advanced" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Criação Avançada
          </TabsTrigger>
          <TabsTrigger value="basic" className="flex items-center gap-2">
            <Gift className="h-4 w-4" />
            Criação Básica
          </TabsTrigger>
          <TabsTrigger value="manage" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Gerenciar
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="cards">
          <UserGiftCards />
        </TabsContent>
        
        <TabsContent value="advanced">
          <AdvancedGiftCardCreator />
        </TabsContent>
        
        <TabsContent value="basic">
          <GiftCardCreator />
        </TabsContent>
        
        <TabsContent value="manage">
          <GiftCardManager />
        </TabsContent>
      </Tabs>
      
      <div className="mt-8">
        <Alert>
          <AlertTitle>Funcionalidades do Sistema</AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-1">
              <p>• <strong>ERC721 Completo:</strong> Padrão NFT totalmente compatível</p>
              <p>• <strong>Categorias:</strong> Alimentação, Entretenimento, Compras e Serviços</p>
              <p>• <strong>Sistema de Validade:</strong> Cards com data de expiração configurável</p>
              <p>• <strong>Saldo e Transações:</strong> Controle completo de gastos</p>
              <p>• <strong>Layout Personalizado:</strong> Interface visual atrativa</p>
              <p>• <strong>Transferências Seguras:</strong> Sistema de taxa para transferências</p>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
};

export default VoucherSystem;
