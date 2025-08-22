
import React from 'react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Shield, AlertTriangle } from 'lucide-react';
import ConnectWallet from '@/components/ConnectWallet';

interface ConnectionAlertsProps {
  isConnected: boolean;
  isAmoy: boolean;
}

const ConnectionAlerts: React.FC<ConnectionAlertsProps> = ({ isConnected, isAmoy }) => {
  if (!isConnected) {
    return (
      <Alert className="mb-4">
        <Shield className="h-5 w-5" />
        <AlertTitle>Conecte sua carteira</AlertTitle>
        <AlertDescription>
          Clique no botão abaixo para conectar sua carteira MetaMask e criar cartões presente NFT.
        </AlertDescription>
      </Alert>
    );
  }

  if (isConnected && !isAmoy) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertTriangle className="h-5 w-5" />
        <AlertTitle>Rede Incorreta</AlertTitle>
        <AlertDescription>
          Conecte-se à rede Amoy (Polygon Testnet) para criar cartões presente NFT.
        </AlertDescription>
      </Alert>
    );
  }

  return null;
};

export default ConnectionAlerts;
