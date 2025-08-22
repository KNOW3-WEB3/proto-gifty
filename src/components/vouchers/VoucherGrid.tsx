
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, Plus, RefreshCw } from 'lucide-react';
import AnimatedVoucherCard from './AnimatedVoucherCard';
import { useWeb3 } from '@/contexts/Web3Context';
import { getUserGiftCards, getAdvancedGiftCardDetails } from '@/services/polygon/giftCardService';
import { useToast } from "@/hooks/use-toast";

interface VoucherData {
  tokenId: number;
  balance: number;
  originalValue: number;
  spent: number;
  category: string;
  expiryDate: Date;
  isActive: boolean;
  transactions: Array<{
    description: string;
    amount: number;
    date: Date;
    type: 'spend' | 'credit';
  }>;
}

const VoucherGrid: React.FC = () => {
  const [vouchers, setVouchers] = useState<VoucherData[]>([]);
  const [filteredVouchers, setFilteredVouchers] = useState<VoucherData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  
  const { account, isConnected } = useWeb3();
  const { toast } = useToast();

  // Simular dados para demonstração
  const generateMockVouchers = (): VoucherData[] => {
    return [
      {
        tokenId: 1,
        balance: 2468.00,
        originalValue: 3000.00,
        spent: 532.00,
        category: 'alimentacao',
        expiryDate: new Date('2024-12-31'),
        isActive: true,
        transactions: [
          { description: 'Café Matinal', amount: 12.50, date: new Date(), type: 'spend' },
          { description: 'Supermercado', amount: 137.82, date: new Date(), type: 'spend' },
          { description: 'Restaurante', amount: 45.30, date: new Date(), type: 'spend' }
        ]
      },
      {
        tokenId: 2,
        balance: 1250.00,
        originalValue: 2000.00,
        spent: 750.00,
        category: 'entretenimento',
        expiryDate: new Date('2024-11-30'),
        isActive: true,
        transactions: [
          { description: 'Cinema', amount: 35.00, date: new Date(), type: 'spend' },
          { description: 'Streaming', amount: 29.90, date: new Date(), type: 'spend' }
        ]
      },
      {
        tokenId: 3,
        balance: 890.50,
        originalValue: 1500.00,
        spent: 609.50,
        category: 'compras',
        expiryDate: new Date('2025-01-15'),
        isActive: true,
        transactions: [
          { description: 'Roupas', amount: 120.00, date: new Date(), type: 'spend' },
          { description: 'Eletrônicos', amount: 89.50, date: new Date(), type: 'spend' }
        ]
      }
    ];
  };

  const loadUserVouchers = async () => {
    if (!account) return;
    
    setIsLoading(true);
    try {
      // Por enquanto, usar dados simulados
      const mockData = generateMockVouchers();
      setVouchers(mockData);
      setFilteredVouchers(mockData);
      
      toast({
        title: "Vouchers carregados",
        description: `${mockData.length} vouchers encontrados.`,
      });
    } catch (error) {
      console.error('Erro ao carregar vouchers:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar seus vouchers.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isConnected && account) {
      loadUserVouchers();
    } else {
      // Carregar dados simulados mesmo sem carteira conectada para demonstração
      const mockData = generateMockVouchers();
      setVouchers(mockData);
      setFilteredVouchers(mockData);
    }
  }, [isConnected, account]);

  useEffect(() => {
    let filtered = vouchers;

    if (searchTerm) {
      filtered = filtered.filter(voucher => 
        voucher.tokenId.toString().includes(searchTerm) ||
        voucher.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(voucher => voucher.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(voucher => 
        statusFilter === 'active' ? voucher.isActive : !voucher.isActive
      );
    }

    setFilteredVouchers(filtered);
  }, [searchTerm, categoryFilter, statusFilter, vouchers]);

  const totalBalance = vouchers.reduce((sum, voucher) => sum + voucher.balance, 0);
  const totalSpent = vouchers.reduce((sum, voucher) => sum + voucher.spent, 0);

  const handleCreateChangeNFT = (changeAmount: number) => {
    toast({
      title: "NFT do Troco Criado!",
      description: `Novo NFT criado com valor de ${new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(changeAmount)}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Summary */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-0">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Seus Vouchers NFT</CardTitle>
              <CardDescription>
                Gerencie e utilize seus cartões presente com tecnologia blockchain
              </CardDescription>
            </div>
            <div className="text-right space-y-2">
              <div>
                <p className="text-sm text-muted-foreground">Saldo Total Disponível</p>
                <p className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(totalBalance)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Total Gasto</p>
                <p className="text-lg font-semibold text-red-600">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(totalSpent)}
                </p>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Filters and Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Buscar por ID ou categoria..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Categoria" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todas Categorias</SelectItem>
                <SelectItem value="alimentacao">Alimentação</SelectItem>
                <SelectItem value="entretenimento">Entretenimento</SelectItem>
                <SelectItem value="compras">Compras</SelectItem>
                <SelectItem value="servicos">Serviços</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos</SelectItem>
                <SelectItem value="active">Ativos</SelectItem>
                <SelectItem value="inactive">Inativos</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={loadUserVouchers} disabled={isLoading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Vouchers Grid */}
      {filteredVouchers.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              {isLoading ? 'Carregando vouchers...' : 'Nenhum voucher encontrado'}
            </p>
            {!isLoading && (
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Criar Primeiro Voucher
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredVouchers.map((voucher) => (
            <AnimatedVoucherCard
              key={voucher.tokenId}
              tokenId={voucher.tokenId}
              currentBalance={voucher.balance}
              originalValue={voucher.originalValue}
              spent={voucher.spent}
              category={voucher.category}
              transactions={voucher.transactions}
              onCreateChangeNFT={handleCreateChangeNFT}
              isActive={voucher.isActive}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default VoucherGrid;
