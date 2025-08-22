
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Filter, RefreshCw, Plus } from 'lucide-react';
import GiftCardDisplay from './GiftCardDisplay';
import { useWeb3 } from '@/contexts/Web3Context';
import { getUserGiftCards, getAdvancedGiftCardDetails } from '@/services/polygon/giftCardService';
import { useToast } from "@/hooks/use-toast";

interface GiftCardData {
  tokenId: number;
  availableBalance: number;
  originalValue: number;
  category: string;
  transactions: { description: string; amount: number }[];
  expiryDate: Date;
  isActive: boolean;
}

// Mock data for demonstration when contract is not available
const generateMockGiftCards = (): GiftCardData[] => {
  return [
    {
      tokenId: 1,
      availableBalance: 2468.00,
      originalValue: 3000.00,
      category: 'alimentacao',
      transactions: [
        { description: 'Café Matinal', amount: 12.50 },
        { description: 'Supermercado', amount: 137.82 },
        { description: 'Lanchonete', amount: 25.00 }
      ],
      expiryDate: new Date('2024-12-31'),
      isActive: true
    },
    {
      tokenId: 2,
      availableBalance: 1250.00,
      originalValue: 2000.00,
      category: 'entretenimento',
      transactions: [
        { description: 'Cinema', amount: 35.00 },
        { description: 'Streaming', amount: 29.90 }
      ],
      expiryDate: new Date('2024-11-30'),
      isActive: true
    },
    {
      tokenId: 3,
      availableBalance: 890.50,
      originalValue: 1500.00,
      category: 'compras',
      transactions: [
        { description: 'Roupas', amount: 120.00 },
        { description: 'Eletrônicos', amount: 89.50 }
      ],
      expiryDate: new Date('2025-01-15'),
      isActive: true
    }
  ];
};

const UserGiftCards: React.FC = () => {
  const [giftCards, setGiftCards] = useState<GiftCardData[]>([]);
  const [filteredCards, setFilteredCards] = useState<GiftCardData[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);
  const [contractAvailable, setContractAvailable] = useState(false);
  
  const { account, isConnected } = useWeb3();
  const { toast } = useToast();
  const navigate = useNavigate();

  const loadUserGiftCards = async () => {
    setIsLoading(true);
    
    if (!account || !isConnected) {
      // Show mock data even when not connected for demonstration
      const mockData = generateMockGiftCards();
      setGiftCards(mockData);
      setFilteredCards(mockData);
      setContractAvailable(false);
      setIsLoading(false);
      return;
    }
    
    try {
      console.log('🔍 Carregando gift cards do usuário:', account);
      
      const tokenIds = await getUserGiftCards(account);
      console.log('📋 Token IDs encontrados:', tokenIds);
      
      if (tokenIds.length === 0) {
        // If no real tokens found, use mock data for demonstration
        const mockData = generateMockGiftCards();
        setGiftCards(mockData);
        setFilteredCards(mockData);
        setContractAvailable(false);
        
        toast({
          title: "Modo Demonstração",
          description: "Exibindo dados simulados. Deploy o contrato para dados reais.",
        });
      } else {
        // Process real contract data
        const cardPromises = tokenIds.map(async (tokenId) => {
          const details = await getAdvancedGiftCardDetails(tokenId);
          if (details) {
            const mockTransactions = [
              { description: 'Café Matinal', amount: 12.50 },
              { description: 'Supermercado', amount: 137.82 },
              { description: 'Lanchonete', amount: 25.00 }
            ].slice(0, Math.floor(Math.random() * 3) + 1);

            return {
              tokenId,
              availableBalance: details.saldoAtual,
              originalValue: details.valorInicial,
              category: details.categoria,
              transactions: mockTransactions,
              expiryDate: new Date(details.dataExpiracao * 1000),
              isActive: details.ativo
            };
          }
          return null;
        });
        
        const cardData = (await Promise.all(cardPromises)).filter(Boolean) as GiftCardData[];
        setGiftCards(cardData);
        setFilteredCards(cardData);
        setContractAvailable(true);
        
        toast({
          title: "Gift Cards carregados",
          description: `${cardData.length} gift cards reais encontrados.`,
        });
      }
    } catch (error) {
      console.error('❌ Erro ao carregar gift cards:', error);
      
      // Fallback to mock data on error
      const mockData = generateMockGiftCards();
      setGiftCards(mockData);
      setFilteredCards(mockData);
      setContractAvailable(false);
      
      toast({
        title: "Modo Demonstração",
        description: "Contrato não disponível. Exibindo dados simulados.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUserGiftCards();
  }, [isConnected, account]);

  useEffect(() => {
    let filtered = giftCards;

    if (searchTerm) {
      filtered = filtered.filter(card => 
        card.tokenId.toString().includes(searchTerm) ||
        card.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (categoryFilter !== 'all') {
      filtered = filtered.filter(card => card.category === categoryFilter);
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(card => 
        statusFilter === 'active' ? card.isActive : !card.isActive
      );
    }

    setFilteredCards(filtered);
  }, [searchTerm, categoryFilter, statusFilter, giftCards]);

  const totalBalance = giftCards.reduce((sum, card) => sum + card.availableBalance, 0);

  const handleCreateGiftCard = () => {
    // Navigate to the advanced creation tab
    navigate('/voucher-system?tab=advanced');
    
    toast({
      title: "Criar Gift Card",
      description: "Redirecionando para a criação avançada de gift cards.",
    });
  };

  const handleBalanceUpdate = () => {
    // Reload gift cards after a transaction
    loadUserGiftCards();
  };

  return (
    <div className="space-y-6">
      {/* Header with Summary */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl">Seus Gift Cards NFT</CardTitle>
              <CardDescription>
                Gerencie e utilize seus cartões presente
                {!contractAvailable && (
                  <span className="text-amber-600 block mt-1">
                    • Modo demonstração - Deploy o contrato para funcionalidade completa
                  </span>
                )}
              </CardDescription>
            </div>
            <div className="text-right">
              <p className="text-sm text-muted-foreground">Saldo Total Disponível</p>
              <p className="text-3xl font-bold text-primary">
                {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(totalBalance)}
              </p>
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

            <Button variant="outline" onClick={loadUserGiftCards} disabled={isLoading}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Gift Cards Grid */}
      {!isConnected ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Conecte sua carteira para ver seus gift cards NFT
            </p>
            <Button>Conectar Carteira</Button>
          </CardContent>
        </Card>
      ) : filteredCards.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              {isLoading ? 'Carregando gift cards...' : 'Nenhum gift card encontrado'}
            </p>
            {!isLoading && (
              <Button onClick={handleCreateGiftCard}>
                <Plus className="mr-2 h-4 w-4" />
                Criar Primeiro Gift Card
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCards.map((card) => (
            <GiftCardDisplay
              key={card.tokenId}
              tokenId={card.tokenId}
              availableBalance={card.availableBalance}
              originalValue={card.originalValue}
              category={card.category}
              transactions={card.transactions}
              expiryDate={card.expiryDate}
              isActive={card.isActive}
              onBalanceUpdate={handleBalanceUpdate}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default UserGiftCards;
