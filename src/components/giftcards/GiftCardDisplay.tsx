import React, { useState } from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { CreditCard, Plus, Eye, Wallet } from 'lucide-react';
import { spendGiftCardBalance } from '@/services/polygon/giftCardService';
import { useToast } from "@/hooks/use-toast";
import { useWeb3 } from '@/contexts/Web3Context';

interface Transaction {
  description: string;
  amount: number;
  date?: Date;
}

interface GiftCardDisplayProps {
  tokenId: number;
  availableBalance: number;
  originalValue: number;
  category: string;
  transactions: Transaction[];
  expiryDate?: Date;
  isActive: boolean;
  cardImageUrl?: string;
  onBalanceUpdate?: () => void;
}

const GiftCardDisplay: React.FC<GiftCardDisplayProps> = ({
  tokenId,
  availableBalance,
  originalValue,
  category,
  transactions,
  expiryDate,
  isActive,
  cardImageUrl,
  onBalanceUpdate
}) => {
  const [isUseDialogOpen, setIsUseDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [spendAmount, setSpendAmount] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { toast } = useToast();
  const { account, isConnected, chainId, connectWallet } = useWeb3();
  
  const usagePercentage = ((originalValue - availableBalance) / originalValue) * 100;
  const usedAmount = originalValue - availableBalance;
  
  // ID da rede Polygon Amoy
  const AMOY_CHAIN_ID = 80002;
  const isAmoy = chainId === AMOY_CHAIN_ID;
  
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

  const handleUseGiftCard = async () => {
    // Primeiro, garantir que a carteira está conectada
    if (!isConnected || !account) {
      console.log('Carteira não conectada, solicitando conexão...');
      try {
        await connectWallet();
        // Após conectar, verificar novamente
        if (!account) {
          toast({
            title: "Carteira não conectada",
            description: "É necessário conectar sua carteira MetaMask para continuar.",
            variant: "destructive",
          });
          return;
        }
      } catch (error) {
        toast({
          title: "Erro de Conexão",
          description: "Não foi possível conectar à carteira MetaMask.",
          variant: "destructive",
        });
        return;
      }
    }

    // Verificar se está na rede correta
    if (!isAmoy) {
      toast({
        title: "Rede incorreta",
        description: "Conecte-se à rede Polygon Amoy Testnet para usar o gift card.",
        variant: "destructive",
      });
      return;
    }
    
    const amount = parseFloat(spendAmount);
    
    if (!amount || amount <= 0) {
      toast({
        title: "Valor Inválido",
        description: "Digite um valor válido para gastar.",
        variant: "destructive",
      });
      return;
    }
    
    if (amount > availableBalance) {
      toast({
        title: "Saldo Insuficiente",
        description: "O valor é maior que o saldo disponível.",
        variant: "destructive",
      });
      return;
    }
    
    if (!description.trim()) {
      toast({
        title: "Descrição Obrigatória",
        description: "Digite uma descrição para a transação.",
        variant: "destructive",
      });
      return;
    }
    
    console.log('Iniciando gasto do gift card via MetaMask...', {
      tokenId,
      amount,
      description,
      account,
      chainId
    });
    
    setIsLoading(true);
    
    try {
      const success = await spendGiftCardBalance(tokenId, amount, description);
      
      if (success) {
        toast({
          title: "Sucesso!",
          description: `${formatCurrency(amount)} gastos com sucesso via MetaMask - ${description}`,
        });
        
        // Reset form
        setSpendAmount('');
        setDescription('');
        setIsUseDialogOpen(false);
        
        // Callback para atualizar o saldo na interface pai
        if (onBalanceUpdate) {
          onBalanceUpdate();
        }
      }
    } catch (error) {
      console.error('Erro ao usar gift card:', error);
      toast({
        title: "Erro",
        description: "Não foi possível processar a transação. Verifique sua carteira e tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <CardContent className="p-0">
        {/* Card Visual Header */}
        <div className={`relative h-40 bg-gradient-to-br ${getCategoryColor(category)} overflow-hidden`}>
          {cardImageUrl ? (
            <img 
              src={cardImageUrl} 
              alt="Gift Card design"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0">
              <div className="absolute top-4 left-4 text-white">
                <CreditCard className="h-6 w-6 mb-2" />
                <p className="text-xs font-medium opacity-90">Gift Card NFT</p>
              </div>
              <div className="absolute bottom-4 right-4 text-white text-right">
                <p className="text-xs opacity-80">#{tokenId}</p>
                <p className="text-sm font-bold capitalize">{category}</p>
              </div>
              {/* Decorative pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')]"></div>
              </div>
            </div>
          )}
          
          {/* Status badge */}
          <div className="absolute top-4 right-4">
            <Badge variant={isActive ? "default" : "destructive"} className="text-xs bg-white/20 text-white">
              {isActive ? 'Ativo' : 'Inativo'}
            </Badge>
          </div>
        </div>

        {/* Card Information */}
        <div className="p-6 space-y-4">
          {/* Wallet Connection Status */}
          {!isConnected && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-center gap-2">
                <Wallet className="h-4 w-4 text-amber-600" />
                <p className="text-sm text-amber-800">
                  Conecte sua carteira MetaMask para usar este gift card
                </p>
              </div>
            </div>
          )}

          {isConnected && !isAmoy && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                <strong>Rede incorreta:</strong> Conecte-se à rede Polygon Amoy Testnet
              </p>
            </div>
          )}

          {isConnected && isAmoy && (
            <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
              <p className="text-sm text-green-800">
                <strong>✓ Conectado:</strong> {account?.substring(0, 8)}...{account?.substring(38)} | Polygon Amoy
              </p>
            </div>
          )}

          {/* Available Balance */}
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-1">Saldo Disponível</p>
            <p className="text-3xl font-bold text-primary">{formatCurrency(availableBalance)}</p>
          </div>

          {/* Recent Transactions */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Últimas Transações</h4>
            <div className="space-y-2 max-h-24 overflow-y-auto">
              {transactions.slice(0, 3).map((transaction, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="truncate flex-1">{transaction.description}</span>
                  <span className="font-medium ml-2">{formatCurrency(transaction.amount)}</span>
                </div>
              ))}
              {transactions.length === 0 && (
                <p className="text-xs text-muted-foreground italic">Nenhuma transação ainda</p>
              )}
            </div>
          </div>

          {/* Usage Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Limite Utilizado: {usagePercentage.toFixed(0)}%</span>
              <span className="font-medium">{formatCurrency(originalValue)}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`bg-gradient-to-r ${getCategoryColor(category)} h-2 rounded-full transition-all duration-500`}
                style={{ width: `${Math.min(usagePercentage, 100)}%` }}
              />
            </div>
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Usado: {formatCurrency(usedAmount)}</span>
              <span>Restante: {formatCurrency(availableBalance)}</span>
            </div>
          </div>

          {/* Expiry Date */}
          {expiryDate && (
            <div className="text-xs text-muted-foreground text-center">
              Válido até: {expiryDate.toLocaleDateString('pt-BR')}
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="flex-1" size="sm">
                  <Eye className="mr-2 h-4 w-4" />
                  Detalhes
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Detalhes do Gift Card #{tokenId}</DialogTitle>
                  <DialogDescription>
                    Informações completas do seu cartão presente
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">Categoria</Label>
                      <p className="text-sm capitalize">{category}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Status</Label>
                      <p className="text-sm">{isActive ? 'Ativo' : 'Inativo'}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Valor Original</Label>
                      <p className="text-sm">{formatCurrency(originalValue)}</p>
                    </div>
                    <div>
                      <Label className="text-sm font-medium">Saldo Atual</Label>
                      <p className="text-sm">{formatCurrency(availableBalance)}</p>
                    </div>
                  </div>
                  {expiryDate && (
                    <div>
                      <Label className="text-sm font-medium">Data de Expiração</Label>
                      <p className="text-sm">{expiryDate.toLocaleDateString('pt-BR')}</p>
                    </div>
                  )}
                  <div>
                    <Label className="text-sm font-medium">Histórico de Transações</Label>
                    <div className="max-h-32 overflow-y-auto space-y-1 mt-2">
                      {transactions.map((transaction, index) => (
                        <div key={index} className="flex justify-between text-xs">
                          <span>{transaction.description}</span>
                          <span>{formatCurrency(transaction.amount)}</span>
                        </div>
                      ))}
                      {transactions.length === 0 && (
                        <p className="text-xs text-muted-foreground">Nenhuma transação realizada</p>
                      )}
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={isUseDialogOpen} onOpenChange={setIsUseDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="flex-1" 
                  size="sm" 
                  disabled={!isActive || availableBalance <= 0}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Usar
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Usar Gift Card via MetaMask</DialogTitle>
                  <DialogDescription>
                    Gaste o saldo do seu cartão presente #{tokenId} usando sua carteira conectada
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  {isConnected && isAmoy && (
                    <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <p className="text-sm text-blue-800">
                        <strong>Carteira:</strong> {account?.substring(0, 8)}...{account?.substring(38)}
                      </p>
                    </div>
                  )}
                  <div>
                    <Label htmlFor="amount">Valor a gastar</Label>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="0.00"
                      value={spendAmount}
                      onChange={(e) => setSpendAmount(e.target.value)}
                      max={availableBalance}
                      step="0.01"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Saldo disponível: {formatCurrency(availableBalance)}
                    </p>
                  </div>
                  <div>
                    <Label htmlFor="description">Descrição da compra</Label>
                    <Input
                      id="description"
                      placeholder="Ex: Almoço no restaurante"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    onClick={handleUseGiftCard} 
                    disabled={isLoading || !spendAmount || !description}
                    className="w-full"
                  >
                    {isLoading ? 'Processando via MetaMask...' : 'Confirmar Gasto via MetaMask'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default GiftCardDisplay;
