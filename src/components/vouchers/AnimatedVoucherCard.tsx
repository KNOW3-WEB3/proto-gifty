
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  CreditCard, 
  TrendingUp, 
  TrendingDown, 
  Coins, 
  Plus,
  RefreshCw,
  Sparkles 
} from 'lucide-react';
import { Motion } from "@/components/ui/motion";

interface VoucherTransaction {
  description: string;
  amount: number;
  date: Date;
  type: 'spend' | 'credit';
}

interface AnimatedVoucherCardProps {
  tokenId: number;
  currentBalance: number;
  originalValue: number;
  spent: number;
  category: string;
  transactions: VoucherTransaction[];
  onCreateChangeNFT?: (changeAmount: number) => void;
  isActive: boolean;
}

const AnimatedVoucherCard: React.FC<AnimatedVoucherCardProps> = ({
  tokenId,
  currentBalance,
  originalValue,
  spent,
  category,
  transactions,
  onCreateChangeNFT,
  isActive
}) => {
  const [isAnimating, setIsAnimating] = useState(false);
  const [displayBalance, setDisplayBalance] = useState(0);
  const [displaySpent, setDisplaySpent] = useState(0);
  
  const changeAmount = currentBalance; // O troco é o saldo atual disponível
  const usagePercentage = (spent / originalValue) * 100;
  
  useEffect(() => {
    // Animação dos números
    setIsAnimating(true);
    const balanceInterval = setInterval(() => {
      setDisplayBalance(prev => {
        const increment = currentBalance / 50;
        if (prev + increment >= currentBalance) {
          clearInterval(balanceInterval);
          return currentBalance;
        }
        return prev + increment;
      });
    }, 20);

    const spentInterval = setInterval(() => {
      setDisplaySpent(prev => {
        const increment = spent / 50;
        if (prev + increment >= spent) {
          clearInterval(spentInterval);
          setIsAnimating(false);
          return spent;
        }
        return prev + increment;
      });
    }, 25);

    return () => {
      clearInterval(balanceInterval);
      clearInterval(spentInterval);
    };
  }, [currentBalance, spent]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'alimentacao': 'from-orange-500 to-orange-600',
      'entretenimento': 'from-purple-500 to-purple-600',
      'compras': 'from-blue-500 to-blue-600',
      'servicos': 'from-green-500 to-green-600'
    };
    return colors[category as keyof typeof colors] || 'from-gray-500 to-gray-600';
  };

  const handleCreateChangeNFT = () => {
    if (onCreateChangeNFT && changeAmount > 0) {
      onCreateChangeNFT(changeAmount);
    }
  };

  return (
    <Motion animation="scale-in" className="h-full">
      <Card className="overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border-0 bg-gradient-to-br from-white to-gray-50">
        {/* Header com gradiente da categoria */}
        <div className={`h-32 bg-gradient-to-br ${getCategoryColor(category)} relative overflow-hidden`}>
          <div className="absolute inset-0 bg-black/10" />
          <div className="absolute top-4 left-4 text-white">
            <CreditCard className="h-6 w-6 mb-2" />
            <p className="text-sm font-medium opacity-90">Gift Card #{tokenId}</p>
          </div>
          <div className="absolute top-4 right-4">
            <Badge variant={isActive ? "default" : "destructive"} className="bg-white/20 text-white border-0">
              {isActive ? 'Ativo' : 'Inativo'}
            </Badge>
          </div>
          <div className="absolute bottom-4 right-4 text-white text-right">
            <p className="text-xs opacity-80 capitalize">{category}</p>
            <p className="text-lg font-bold">{formatCurrency(originalValue)}</p>
          </div>
          
          {/* Padrão decorativo */}
          <div className="absolute inset-0 opacity-20">
            <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')]"></div>
          </div>
        </div>

        <CardContent className="p-6 space-y-6">
          {/* Saldo Disponível */}
          <Motion animation="fade-up" delay={200}>
            <div className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Coins className="h-5 w-5 text-green-600" />
                <p className="text-sm text-muted-foreground">Saldo Disponível</p>
              </div>
              <p className={`text-4xl font-bold text-green-600 ${isAnimating ? 'animate-pulse' : ''}`}>
                {formatCurrency(displayBalance)}
              </p>
            </div>
          </Motion>

          {/* Estatísticas de Uso */}
          <Motion animation="fade-up" delay={400}>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <TrendingDown className="h-4 w-4 text-red-600" />
                  <p className="text-xs text-red-600 font-medium">Gasto</p>
                </div>
                <p className={`text-xl font-bold text-red-600 ${isAnimating ? 'animate-pulse' : ''}`}>
                  {formatCurrency(displaySpent)}
                </p>
              </div>
              
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Sparkles className="h-4 w-4 text-blue-600" />
                  <p className="text-xs text-blue-600 font-medium">Troco</p>
                </div>
                <p className="text-xl font-bold text-blue-600">
                  {formatCurrency(changeAmount)}
                </p>
              </div>
            </div>
          </Motion>

          {/* Progress Bar */}
          <Motion animation="fade-up" delay={600}>
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Utilização</span>
                <span className="font-medium">{usagePercentage.toFixed(1)}%</span>
              </div>
              <Progress 
                value={usagePercentage} 
                className="h-3 bg-gray-100"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>R$ 0</span>
                <span>{formatCurrency(originalValue)}</span>
              </div>
            </div>
          </Motion>

          {/* Últimas Transações */}
          <Motion animation="fade-up" delay={800}>
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                <TrendingUp className="h-4 w-4" />
                Últimas Transações
              </h4>
              <div className="space-y-1 max-h-20 overflow-y-auto">
                {transactions.slice(0, 3).map((transaction, index) => (
                  <div key={index} className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded">
                    <span className="truncate flex-1">{transaction.description}</span>
                    <span className={`font-medium ml-2 ${
                      transaction.type === 'spend' ? 'text-red-600' : 'text-green-600'
                    }`}>
                      {transaction.type === 'spend' ? '-' : '+'}{formatCurrency(transaction.amount)}
                    </span>
                  </div>
                ))}
                {transactions.length === 0 && (
                  <p className="text-xs text-muted-foreground italic p-2">Nenhuma transação registrada</p>
                )}
              </div>
            </div>
          </Motion>

          {/* Ações */}
          <Motion animation="fade-up" delay={1000}>
            <div className="flex gap-2 pt-2">
              <Button 
                variant="outline" 
                className="flex-1" 
                size="sm"
                disabled={!isActive}
              >
                <RefreshCw className="mr-2 h-4 w-4" />
                Recarregar
              </Button>
              <Button 
                className="flex-1" 
                size="sm"
                onClick={handleCreateChangeNFT}
                disabled={!isActive || changeAmount <= 0}
              >
                <Plus className="mr-2 h-4 w-4" />
                NFT do Troco
              </Button>
            </div>
          </Motion>
        </CardContent>
      </Card>
    </Motion>
  );
};

export default AnimatedVoucherCard;
