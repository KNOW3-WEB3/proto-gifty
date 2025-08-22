
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, Coins, ArrowRight, Users, Zap } from 'lucide-react';
import TBACreator from '@/components/tba/TBACreator';
import TBAManager from '@/components/tba/TBAManager';
import TBAHeritage from '@/components/tba/TBAHeritage';
import { useWeb3 } from '@/contexts/Web3Context';

const TokenBoundAccounts = () => {
  const { isConnected, account } = useWeb3();
  const [selectedTBA, setSelectedTBA] = useState<number | null>(null);

  const features = [
    {
      icon: Wallet,
      title: "Carteira Própria",
      description: "Cada NFT possui sua própria carteira Ethereum",
      color: "bg-blue-500"
    },
    {
      icon: Coins,
      title: "Assets Próprios",
      description: "NFTs podem possuir tokens, outros NFTs e ETH",
      color: "bg-green-500"
    },
    {
      icon: ArrowRight,
      title: "Herança Automática",
      description: "Novos NFTs herdam assets do NFT pai",
      color: "bg-purple-500"
    },
    {
      icon: Users,
      title: "Relacionamentos",
      description: "Crie hierarquias e famílias de NFTs",
      color: "bg-orange-500"
    }
  ];

  const stats = [
    { label: "TBAs Criados", value: "1,247" },
    { label: "Volume Gerenciado", value: "2.4 ETH" },
    { label: "NFTs Ativos", value: "856" },
    { label: "Transações", value: "3,921" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <Badge variant="outline" className="px-4 py-2">
            <Zap className="h-4 w-4 mr-2" />
            Token Bound Accounts (ERC-6551)
          </Badge>
          <h1 className="text-4xl font-bold tracking-tight">
            NFTs com <span className="text-primary">Carteiras Próprias</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Transforme seus NFTs em entidades autônomas capazes de possuir assets, 
            executar transações e criar hierarquias de herança
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map((stat, index) => (
            <Card key={index}>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className={`w-12 h-12 rounded-lg ${feature.color} flex items-center justify-center mb-4`}>
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Main Interface */}
        <Card>
          <CardHeader>
            <CardTitle>Token Bound Account Management</CardTitle>
            <CardDescription>
              Crie e gerencie NFTs com carteiras próprias usando o padrão ERC-6551
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isConnected ? (
              <div className="text-center py-12">
                <Wallet className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">Conecte sua Carteira</h3>
                <p className="text-muted-foreground mb-4">
                  Conecte sua carteira Web3 para criar e gerenciar Token Bound Accounts
                </p>
                <Button>Conectar Carteira</Button>
              </div>
            ) : (
              <Tabs defaultValue="create" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="create">Criar TBA</TabsTrigger>
                  <TabsTrigger value="manage">Gerenciar</TabsTrigger>
                  <TabsTrigger value="heritage">Herança</TabsTrigger>
                </TabsList>

                <TabsContent value="create" className="mt-6">
                  <TBACreator onTBACreated={setSelectedTBA} />
                </TabsContent>

                <TabsContent value="manage" className="mt-6">
                  <TBAManager selectedTBA={selectedTBA} />
                </TabsContent>

                <TabsContent value="heritage" className="mt-6">
                  <TBAHeritage selectedTBA={selectedTBA} />
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>

        {/* How it Works */}
        <Card>
          <CardHeader>
            <CardTitle>Como Funciona</CardTitle>
            <CardDescription>
              Entenda o padrão ERC-6551 e Token Bound Accounts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-blue-600 font-bold">1</span>
                </div>
                <h4 className="font-semibold">Criar NFT</h4>
                <p className="text-sm text-muted-foreground">
                  Mint um NFT no contrato ERC-721
                </p>
              </div>
              
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-green-600 font-bold">2</span>
                </div>
                <h4 className="font-semibold">Deploy TBA</h4>
                <p className="text-sm text-muted-foreground">
                  Cria uma carteira vinculada ao NFT
                </p>
              </div>
              
              <div className="text-center space-y-2">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto">
                  <span className="text-purple-600 font-bold">3</span>
                </div>
                <h4 className="font-semibold">Usar Assets</h4>
                <p className="text-sm text-muted-foreground">
                  NFT pode possuir e transferir assets
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default TokenBoundAccounts;
