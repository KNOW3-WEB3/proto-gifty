import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ConnectWallet from '@/components/ConnectWallet';
import { useWeb3 } from '@/contexts/Web3Context';
import { Shield, AlertTriangle, TrendingUp, Lock, Coins, Banknote, RefreshCcw, BadgeDollarSign } from 'lucide-react';
import ZKVoucherIssuer from '@/components/zk/ZKVoucherIssuer';
import ZKVoucherManager from '@/components/zk/ZKVoucherManager';
import RewardsDisplay from '@/components/zk/RewardsDisplay';
import { Separator } from "@/components/ui/separator";
import { AMOY_CHAIN_ID } from '@/services/polygon/mumbaiProvider';

const ZKVouchers: React.FC = () => {
  const { isConnected, chainId, account } = useWeb3();
  
  const isAmoy = chainId === AMOY_CHAIN_ID;
  
  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold">NFT Gift-Card com ZK Proofs</h1>
        <p className="text-muted-foreground mt-2">
          Sistema de cartões-presente NFT com privacidade garantida por provas de conhecimento zero
        </p>
      </header>
      
      {!isConnected && (
        <Alert className="mb-6">
          <Shield className="h-5 w-5" />
          <AlertTitle>Conecte sua carteira</AlertTitle>
          <AlertDescription>
            Para interagir com o sistema de vouchers ZK, você precisa conectar sua carteira.
            <div className="mt-4">
              <ConnectWallet variant="default" />
            </div>
          </AlertDescription>
        </Alert>
      )}
      
      {isConnected && !isAmoy && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Rede Incorreta</AlertTitle>
          <AlertDescription>
            Por favor, conecte-se à rede Polygon Amoy Testnet para usar o sistema de vouchers ZK.
          </AlertDescription>
        </Alert>
      )}
      
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4">Principais Características</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <Banknote className="mr-2 h-5 w-5" />
                Emissão Econômica
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Taxa menor que 0.5% vs US$ 4-7 tradicionais. Economia significativa para volumes pequenos.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Transparência
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Rastreamento completo on-chain. Elimina fraudes por duplicação e permite auditoria em tempo real.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <RefreshCcw className="mr-2 h-5 w-5" />
                Recarga
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Sistema de notificações previne o "breakage" (perda de 20% dos cartões). Recarregue seus cartões facilmente.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <Lock className="mr-2 h-5 w-5" />
                Privacidade
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                ZK Proofs garantem privacidade nas transações. Histórico protegido em conformidade com LGPD/GDPR.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <Coins className="mr-2 h-5 w-5" />
                Liquidação
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Liquidação instantânea via stablecoins. Redução do tempo de settlement de dias para segundos.
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center">
                <BadgeDollarSign className="mr-2 h-5 w-5" />
                Engajamento
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Cashback em tokens $VCHR. Gamificação e marketplace para manter usuários ativos.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {isConnected && isAmoy && (
        <>
          <Separator className="my-6" />
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Tabs defaultValue="issue">
                <TabsList className="w-full grid grid-cols-2">
                  <TabsTrigger value="issue">Emitir Voucher</TabsTrigger>
                  <TabsTrigger value="manage">Gerenciar</TabsTrigger>
                </TabsList>
                
                <TabsContent value="issue" className="mt-4">
                  <ZKVoucherIssuer />
                </TabsContent>
                
                <TabsContent value="manage" className="mt-4">
                  <ZKVoucherManager />
                </TabsContent>
              </Tabs>
            </div>
            
            <div>
              <RewardsDisplay />
              
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle>Seu endereço</CardTitle>
                  <CardDescription>Wallet conectada</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm font-mono break-all">
                    {account}
                  </p>
                  <p className="text-xs text-muted-foreground mt-2">
                    Rede: Polygon Amoy Testnet
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ZKVouchers;
