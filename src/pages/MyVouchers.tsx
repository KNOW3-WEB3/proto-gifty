
import React from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import UserGiftCards from '@/components/giftcards/UserGiftCards';
import ConnectWallet from '@/components/ConnectWallet';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Shield, AlertTriangle, Gift } from 'lucide-react';
import { AMOY_CHAIN_ID } from '@/services/polygon/mumbaiProvider';

const MyVouchers: React.FC = () => {
  const { isConnected, chainId } = useWeb3();
  const isAmoy = chainId === AMOY_CHAIN_ID;

  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      <header className="mb-8 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Gift className="h-8 w-8 text-primary" />
          <h1 className="text-4xl font-bold">Meus Gift Cards NFT</h1>
        </div>
        <p className="text-muted-foreground text-lg">
          Visualize e gerencie todos os seus cartões presente NFT na blockchain
        </p>
      </header>

      {!isConnected && (
        <Alert className="mb-6 max-w-2xl mx-auto">
          <Shield className="h-5 w-5" />
          <AlertTitle>Conecte sua carteira</AlertTitle>
          <AlertDescription>
            Para ver seus gift cards NFT, você precisa conectar sua carteira Web3.
            <div className="mt-4">
              <ConnectWallet variant="default" />
            </div>
          </AlertDescription>
        </Alert>
      )}

      {isConnected && !isAmoy && (
        <Alert variant="destructive" className="mb-6 max-w-2xl mx-auto">
          <AlertTriangle className="h-5 w-5" />
          <AlertTitle>Rede Incorreta</AlertTitle>
          <AlertDescription>
            Por favor, conecte-se à rede Polygon Amoy Testnet para ver seus gift cards.
          </AlertDescription>
        </Alert>
      )}

      {isConnected && isAmoy && <UserGiftCards />}
    </div>
  );
};

export default MyVouchers;
