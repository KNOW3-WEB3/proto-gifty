
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Wallet, 
  Send, 
  ArrowDownUp, 
  Coins, 
  Image,
  ExternalLink,
  Copy,
  RefreshCw
} from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from "@/hooks/use-toast";

interface TBAManagerProps {
  selectedTBA: number | null;
}

interface TBAAsset {
  type: 'ETH' | 'ERC20' | 'ERC721';
  name: string;
  symbol?: string;
  balance: string;
  value?: string;
  tokenId?: string;
  contractAddress?: string;
}

interface Transaction {
  id: string;
  type: 'send' | 'receive';
  asset: string;
  amount: string;
  from: string;
  to: string;
  timestamp: Date;
  hash: string;
}

const TBAManager: React.FC<TBAManagerProps> = ({ selectedTBA }) => {
  const { account } = useWeb3();
  const [tbaAddress, setTbaAddress] = useState<string>('');
  const [assets, setAssets] = useState<TBAAsset[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Mock data para demonstração
  useEffect(() => {
    if (selectedTBA) {
      const mockTbaAddress = `0x${Math.random().toString(16).substr(2, 40)}`;
      setTbaAddress(mockTbaAddress);
      
      setAssets([
        {
          type: 'ETH',
          name: 'Ethereum',
          symbol: 'ETH',
          balance: '0.5',
          value: '$1,250.00'
        },
        {
          type: 'ERC20',
          name: 'USD Coin',
          symbol: 'USDC',
          balance: '100.0',
          value: '$100.00',
          contractAddress: '0xA0b86a33E6441234A5Cc'
        },
        {
          type: 'ERC721',
          name: 'CryptoPunks',
          balance: '1',
          tokenId: '1234',
          contractAddress: '0xb47e3cd837dDF8e4c57F05d70Ab865de6e193BBB'
        }
      ]);

      setTransactions([
        {
          id: '1',
          type: 'receive',
          asset: 'ETH',
          amount: '0.1',
          from: '0x742...4f2a',
          to: mockTbaAddress,
          timestamp: new Date(Date.now() - 3600000),
          hash: '0xabc123...'
        },
        {
          id: '2',
          type: 'send',
          asset: 'USDC',
          amount: '50.0',
          from: mockTbaAddress,
          to: '0x123...abc4',
          timestamp: new Date(Date.now() - 7200000),
          hash: '0xdef456...'
        }
      ]);
    }
  }, [selectedTBA]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copiado!",
      description: "Endereço copiado para a área de transferência.",
    });
  };

  const handleSendAsset = () => {
    toast({
      title: "Função em Desenvolvimento",
      description: "A funcionalidade de envio será implementada em breve.",
    });
  };

  const refreshAssets = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Assets Atualizados",
        description: "Lista de assets foi atualizada com sucesso.",
      });
    }, 1000);
  };

  if (!selectedTBA) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <Wallet className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Selecione um TBA</h3>
          <p className="text-muted-foreground">
            Crie um novo Token Bound Account ou selecione um existente para gerenciar.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* TBA Info Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Token Bound Account #{selectedTBA}</CardTitle>
              <CardDescription>
                Gerencie os assets e transações do seu TBA
              </CardDescription>
            </div>
            <Badge variant="outline" className="px-3 py-1">
              Ativo
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
            <Wallet className="h-4 w-4 text-muted-foreground" />
            <code className="text-sm flex-1">{tbaAddress}</code>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => copyToClipboard(tbaAddress)}
            >
              <Copy className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => window.open(`https://etherscan.io/address/${tbaAddress}`, '_blank')}
            >
              <ExternalLink className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Main Management Interface */}
      <Tabs defaultValue="assets" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="assets">Assets</TabsTrigger>
          <TabsTrigger value="transactions">Transações</TabsTrigger>
          <TabsTrigger value="actions">Ações</TabsTrigger>
        </TabsList>

        <TabsContent value="assets" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Portfolio</CardTitle>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={refreshAssets}
                  disabled={isLoading}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                  Atualizar
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {assets.map((asset, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        {asset.type === 'ETH' && <Coins className="h-5 w-5 text-white" />}
                        {asset.type === 'ERC20' && <Wallet className="h-5 w-5 text-white" />}
                        {asset.type === 'ERC721' && <Image className="h-5 w-5 text-white" />}
                      </div>
                      <div>
                        <p className="font-medium">{asset.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {asset.symbol || `Token ID: ${asset.tokenId}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{asset.balance} {asset.symbol}</p>
                      {asset.value && (
                        <p className="text-sm text-muted-foreground">{asset.value}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Transações</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {transactions.map((tx) => (
                  <div key={tx.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        tx.type === 'receive' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                        {tx.type === 'receive' ? (
                          <ArrowDownUp className="h-5 w-5 text-green-600 rotate-180" />
                        ) : (
                          <Send className="h-5 w-5 text-red-600" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">
                          {tx.type === 'receive' ? 'Recebido' : 'Enviado'} {tx.amount} {tx.asset}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {tx.type === 'receive' ? `De: ${tx.from}` : `Para: ${tx.to}`}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">
                        {tx.timestamp.toLocaleString()}
                      </p>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => window.open(`https://etherscan.io/tx/${tx.hash}`, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="actions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Enviar Assets</CardTitle>
                <CardDescription>
                  Envie ETH, tokens ou NFTs para outro endereço
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input placeholder="Endereço de destino" />
                <Input placeholder="Quantidade" />
                <Button onClick={handleSendAsset} className="w-full">
                  <Send className="mr-2 h-4 w-4" />
                  Enviar
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Interações DApp</CardTitle>
                <CardDescription>
                  Execute ações em protocolos DeFi
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button variant="outline" className="w-full">
                  Conectar a Uniswap
                </Button>
                <Button variant="outline" className="w-full">
                  Conectar a OpenSea
                </Button>
                <Button variant="outline" className="w-full">
                  Conectar a Compound
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TBAManager;
