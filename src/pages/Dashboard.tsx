
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useWeb3 } from '@/contexts/Web3Context';
import ConnectWallet from '@/components/ConnectWallet';
import { 
  Wallet, 
  CreditCard, 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  Gift,
  Plus,
  ExternalLink,
  Activity,
  DollarSign,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const { isConnected, account, balance, chainId } = useWeb3();
  
  const isEthereum = chainId === 1 || chainId === 11155111; // Mainnet ou Sepolia
  
  // Mock data - em produção, viria da blockchain
  const userStats = {
    totalCards: 12,
    totalValue: 2847.50,
    activeCards: 8,
    usedValue: 1423.25,
    marketplaceListings: 3,
    totalTransactions: 47
  };

  const recentActivity = [
    { type: 'created', description: 'Gift Card criado', value: 'R$ 500,00', time: '2h atrás' },
    { type: 'spent', description: 'Compra no Supermercado', value: 'R$ 87,50', time: '5h atrás' },
    { type: 'listed', description: 'Card listado no marketplace', value: 'R$ 200,00', time: '1d atrás' },
    { type: 'received', description: 'Gift Card recebido', value: 'R$ 150,00', time: '2d atrás' }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'created': return <Plus className="h-4 w-4 text-green-600" />;
      case 'spent': return <ShoppingBag className="h-4 w-4 text-red-600" />;
      case 'listed': return <TrendingUp className="h-4 w-4 text-blue-600" />;
      case 'received': return <Gift className="h-4 w-4 text-purple-600" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto py-8 px-4 md:px-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Dashboard NFTPay</h1>
          <p className="text-muted-foreground">
            Plataforma descentralizada para criação e gestão de Gift Cards NFT
          </p>
        </div>
        
        <div className="flex items-center gap-4 mt-4 md:mt-0">
          {isConnected && (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <Zap className="h-3 w-3 mr-1" />
                Conectado
              </Badge>
              {isEthereum && (
                <Badge variant="secondary">
                  Ethereum
                </Badge>
              )}
            </div>
          )}
          <ConnectWallet size="lg" />
        </div>
      </div>

      {/* Alertas de Conexão */}
      {!isConnected && (
        <Alert className="mb-6 border-blue-200 bg-blue-50">
          <Wallet className="h-5 w-5" />
          <AlertTitle>Conecte sua carteira</AlertTitle>
          <AlertDescription>
            Para acessar todas as funcionalidades da plataforma NFTPay, conecte sua carteira Ethereum.
          </AlertDescription>
        </Alert>
      )}

      {isConnected && !isEthereum && (
        <Alert variant="destructive" className="mb-6">
          <AlertTitle>Rede não suportada</AlertTitle>
          <AlertDescription>
            Conecte-se à rede Ethereum Mainnet ou Sepolia Testnet para usar a plataforma.
          </AlertDescription>
        </Alert>
      )}

      {/* Estatísticas Principais */}
      {isConnected && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Saldo na Carteira</CardTitle>
              <Wallet className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{balance ? `${parseFloat(balance).toFixed(4)} ETH` : '0.0000 ETH'}</div>
              <p className="text-xs text-muted-foreground">Endereço: {account?.substring(0, 6)}...{account?.substring(38)}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total em Gift Cards</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {userStats.totalValue.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">{userStats.totalCards} cards ativos</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Valor Utilizado</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {userStats.usedValue.toLocaleString()}</div>
              <Progress value={(userStats.usedValue / userStats.totalValue) * 100} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">No Marketplace</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userStats.marketplaceListings}</div>
              <p className="text-xs text-muted-foreground">cards listados</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Conteúdo Principal */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Visão Geral</TabsTrigger>
          <TabsTrigger value="create">Criar Cards</TabsTrigger>
          <TabsTrigger value="manage">Gerenciar</TabsTrigger>
          <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Atividade Recente */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Atividade Recente
                </CardTitle>
                <CardDescription>Suas últimas transações e atividades</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center gap-3">
                      {getActivityIcon(activity.type)}
                      <div>
                        <p className="font-medium text-sm">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                    <span className="font-semibold text-sm">{activity.value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Ações Rápidas */}
            <Card>
              <CardHeader>
                <CardTitle>Ações Rápidas</CardTitle>
                <CardDescription>Acesse rapidamente as principais funcionalidades</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link to="/vouchers" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Criar Novo Gift Card
                  </Button>
                </Link>
                
                <Link to="/gift-marketplace" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Explorar Marketplace
                  </Button>
                </Link>
                
                <Link to="/vouchers" className="block">
                  <Button className="w-full justify-start" variant="outline">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Meus Gift Cards
                  </Button>
                </Link>
                
                <Button className="w-full justify-start" variant="outline" asChild>
                  <a href="https://etherscan.io" target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ver no Etherscan
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="create">
          <Card>
            <CardHeader>
              <CardTitle>Criar Gift Cards NFT</CardTitle>
              <CardDescription>
                Crie seus próprios gift cards como NFTs na blockchain Ethereum
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Gift className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Sistema de Criação</h3>
                <p className="text-muted-foreground mb-6">
                  Acesse o sistema completo de criação de gift cards NFT
                </p>
                <Link to="/vouchers">
                  <Button size="lg">
                    <Plus className="h-4 w-4 mr-2" />
                    Ir para Sistema de Criação
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage">
          <Card>
            <CardHeader>
              <CardTitle>Gerenciar Gift Cards</CardTitle>
              <CardDescription>
                Visualize e gerencie todos os seus gift cards NFT
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <CreditCard className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Seus Gift Cards</h3>
                <p className="text-muted-foreground mb-6">
                  Visualize saldos, histórico e gerencie seus cards
                </p>
                <Link to="/vouchers">
                  <Button size="lg" variant="outline">
                    <CreditCard className="h-4 w-4 mr-2" />
                    Ver Meus Cards
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="marketplace">
          <Card>
            <CardHeader>
              <CardTitle>Marketplace de Gift Cards</CardTitle>
              <CardDescription>
                Compre, venda e troque gift cards NFT com outros usuários
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <ShoppingBag className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Marketplace</h3>
                <p className="text-muted-foreground mb-6">
                  Explore o marketplace descentralizado de gift cards
                </p>
                <Link to="/gift-marketplace">
                  <Button size="lg" variant="outline">
                    <ShoppingBag className="h-4 w-4 mr-2" />
                    Explorar Marketplace
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Informações da Plataforma */}
      <div className="mt-8">
        <Alert>
          <Gift className="h-4 w-4" />
          <AlertTitle>Plataforma NFTPay</AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-1">
              <p>• <strong>Blockchain:</strong> Ethereum (Mainnet & Sepolia Testnet)</p>
              <p>• <strong>Padrão:</strong> ERC-721 para NFTs com funcionalidades avançadas</p>
              <p>• <strong>Segurança:</strong> Contratos auditados e código open source</p>
              <p>• <strong>Marketplace:</strong> Sistema descentralizado de compra e venda</p>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
};

export default Dashboard;
