
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Wallet, 
  CreditCard, 
  DollarSign, 
  TrendingUp,
  Activity,
  Users
} from 'lucide-react';

interface UserStatsProps {
  balance: string | null;
  account: string | null;
  userStats: {
    totalCards: number;
    totalValue: number;
    activeCards: number;
    usedValue: number;
    marketplaceListings: number;
    totalTransactions: number;
  };
}

const UserStats = ({ balance, account, userStats }: UserStatsProps) => {
  const usagePercentage = (userStats.usedValue / userStats.totalValue) * 100;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {/* Saldo na Carteira */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Saldo ETH</CardTitle>
          <Wallet className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {balance ? `${parseFloat(balance).toFixed(4)} ETH` : '0.0000 ETH'}
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            {account ? `${account.substring(0, 6)}...${account.substring(38)}` : 'Não conectado'}
          </p>
          <Badge variant="outline" className="mt-2 text-xs">
            Ethereum
          </Badge>
        </CardContent>
      </Card>

      {/* Total em Gift Cards */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total em Cards</CardTitle>
          <CreditCard className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">R$ {userStats.totalValue.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground mt-1">
            {userStats.totalCards} cards • {userStats.activeCards} ativos
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Progress value={usagePercentage} className="flex-1" />
            <span className="text-xs text-muted-foreground">{usagePercentage.toFixed(0)}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Valor Utilizado */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Valor Gasto</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">R$ {userStats.usedValue.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground mt-1">
            R$ {(userStats.totalValue - userStats.usedValue).toLocaleString()} disponível
          </p>
          <Badge variant={usagePercentage > 75 ? "destructive" : usagePercentage > 50 ? "default" : "secondary"} className="mt-2 text-xs">
            {usagePercentage > 75 ? "Alto uso" : usagePercentage > 50 ? "Uso moderado" : "Baixo uso"}
          </Badge>
        </CardContent>
      </Card>

      {/* Marketplace */}
      <Card className="hover:shadow-lg transition-shadow">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Marketplace</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{userStats.marketplaceListings}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Cards listados para venda
          </p>
          <Badge variant="outline" className="mt-2 text-xs">
            Ativo no marketplace
          </Badge>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserStats;
