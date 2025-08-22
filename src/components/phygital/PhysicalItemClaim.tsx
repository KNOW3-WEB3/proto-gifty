
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Gift, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";
import { useWeb3 } from '@/contexts/Web3Context';
import QRCodeScanner from './QRCodeScanner';

interface ClaimData {
  nft: {
    name: string;
    description: string;
    image: string;
    attributes: Array<{ trait_type: string; value: string }>;
  };
  productType: string;
  timestamp: number;
  claimId: string;
}

interface ClaimStatus {
  status: 'pending' | 'processing' | 'completed' | 'failed';
  message: string;
  transactionHash?: string;
}

const PhysicalItemClaim: React.FC = () => {
  const [claimData, setClaimData] = useState<ClaimData | null>(null);
  const [claimStatus, setClaimStatus] = useState<ClaimStatus | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { account, isConnected } = useWeb3();
  const { toast } = useToast();

  useEffect(() => {
    // Check if there's claim data in URL params
    const urlParams = new URLSearchParams(window.location.search);
    const dataParam = urlParams.get('data');
    
    if (dataParam) {
      try {
        const decoded = JSON.parse(decodeURIComponent(dataParam));
        setClaimData(decoded);
      } catch (error) {
        console.error('Error parsing claim data:', error);
      }
    }
  }, []);

  const processClaim = async () => {
    if (!claimData || !isConnected || !account) {
      toast({
        title: "Erro",
        description: "Conecte sua carteira para reivindicar o NFT.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    setClaimStatus({
      status: 'processing',
      message: 'Processando reivindicação...'
    });

    try {
      // Simulate NFT minting process
      await new Promise(resolve => setTimeout(resolve, 3000));

      // In a real implementation, this would:
      // 1. Verify the claim is valid and not already used
      // 2. Mint the NFT to the user's address
      // 3. Record the claim in the database

      const mockTxHash = `0x${Math.random().toString(16).substr(2, 64)}`;

      setClaimStatus({
        status: 'completed',
        message: 'NFT reivindicado com sucesso!',
        transactionHash: mockTxHash
      });

      toast({
        title: "Sucesso!",
        description: `NFT "${claimData.nft.name}" reivindicado com sucesso!`,
      });

    } catch (error) {
      console.error('Claim error:', error);
      setClaimStatus({
        status: 'failed',
        message: 'Falha ao reivindicar o NFT. Tente novamente.'
      });

      toast({
        title: "Erro",
        description: "Não foi possível reivindicar o NFT.",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processing':
        return <Clock className="h-5 w-5 text-yellow-500 animate-spin" />;
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing':
        return 'yellow';
      case 'completed':
        return 'green';
      case 'failed':
        return 'red';
      default:
        return 'gray';
    }
  };

  if (!claimData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gift className="h-5 w-5" />
              Reivindicar NFT Físico
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center space-y-4">
              <Gift className="h-16 w-16 mx-auto text-muted-foreground" />
              <div>
                <h3 className="font-semibold mb-2">Escaneie um QR Code</h3>
                <p className="text-muted-foreground">
                  Use o scanner abaixo para escanear o QR code do seu produto físico
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <QRCodeScanner />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* NFT Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="h-5 w-5" />
            NFT para Reivindicar
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* NFT Image */}
            <div className="space-y-4">
              {claimData.nft.image ? (
                <img 
                  src={claimData.nft.image} 
                  alt={claimData.nft.name}
                  className="w-full rounded-lg border aspect-square object-cover"
                />
              ) : (
                <div className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center">
                  <Gift className="h-16 w-16 text-muted-foreground" />
                </div>
              )}
              
              <Badge variant="secondary" className="w-fit">
                {claimData.productType}
              </Badge>
            </div>

            {/* NFT Details */}
            <div className="space-y-4">
              <div>
                <h3 className="text-2xl font-bold">{claimData.nft.name}</h3>
                <p className="text-muted-foreground mt-2">{claimData.nft.description}</p>
              </div>

              {/* Attributes */}
              {claimData.nft.attributes.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-semibold">Atributos:</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {claimData.nft.attributes.map((attr, index) => (
                      <div key={index} className="p-2 bg-muted rounded text-sm">
                        <div className="font-medium">{attr.trait_type}</div>
                        <div className="text-muted-foreground">{attr.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Claim Info */}
              <div className="p-3 bg-muted rounded text-sm">
                <div><strong>ID da Reivindicação:</strong> {claimData.claimId}</div>
                <div><strong>Criado em:</strong> {new Date(claimData.timestamp).toLocaleString()}</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Claim Status */}
      {claimStatus && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {getStatusIcon(claimStatus.status)}
              Status da Reivindicação
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant={getStatusColor(claimStatus.status) as any}>
                  {claimStatus.status.toUpperCase()}
                </Badge>
                <span>{claimStatus.message}</span>
              </div>
              
              {claimStatus.transactionHash && (
                <div className="p-3 bg-muted rounded text-sm">
                  <div><strong>Transaction Hash:</strong></div>
                  <div className="font-mono break-all">{claimStatus.transactionHash}</div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Claim Action */}
      {!claimStatus || claimStatus.status === 'failed' ? (
        <Card>
          <CardContent className="pt-6">
            {!isConnected ? (
              <div className="text-center space-y-4">
                <p className="text-muted-foreground">Conecte sua carteira para reivindicar este NFT</p>
                <Button onClick={() => {/* trigger wallet connection */}}>
                  Conectar Carteira
                </Button>
              </div>
            ) : (
              <Button 
                onClick={processClaim} 
                disabled={isProcessing}
                className="w-full"
                size="lg"
              >
                {isProcessing ? 'Processando...' : 'Reivindicar NFT'}
              </Button>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
};

export default PhysicalItemClaim;
