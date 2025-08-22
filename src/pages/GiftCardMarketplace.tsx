import { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from '@/hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { getUserGiftCards, getAdvancedGiftCardDetails } from '@/services/polygon/giftCardService';
import Footer from '@/components/Footer';
import GiftCardGrid from '@/components/giftcards/marketplace/GiftCardGrid';
import GiftCardFilters from '@/components/giftcards/marketplace/GiftCardFilters';
import GiftCardStats from '@/components/giftcards/marketplace/GiftCardStats';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, TrendingUp, Store, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const GiftCardMarketplace = () => {
  const { account, isConnected } = useWeb3();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [sortBy, setSortBy] = useState('recent');

  // Dados simulados de gift cards no marketplace
  const mockMarketplaceCards = [
    {
      tokenId: 1,
      owner: '0x1234...5678',
      price: 0.05,
      category: 'alimentacao',
      saldoAtual: 250,
      valorInicial: 500,
      dataCriacao: Date.now() - 86400000,
      isListed: true,
      imageUrl: 'https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400'
    },
    {
      tokenId: 2,
      owner: '0x8765...4321',
      price: 0.08,
      category: 'entretenimento',
      saldoAtual: 150,
      valorInicial: 300,
      dataCriacao: Date.now() - 172800000,
      isListed: true,
      imageUrl: 'https://images.unsplash.com/photo-1489599611748-ebdea1b87e96?w=400'
    },
    {
      tokenId: 3,
      owner: '0x9999...1111',
      price: 0.12,
      category: 'compras',
      saldoAtual: 800,
      valorInicial: 1000,
      dataCriacao: Date.now() - 259200000,
      isListed: true,
      imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400'
    },
    {
      tokenId: 4,
      owner: '0x2222...3333',
      price: 0.06,
      category: 'servicos',
      saldoAtual: 180,
      valorInicial: 200,
      dataCriacao: Date.now() - 345600000,
      isListed: true,
      imageUrl: 'https://images.unsplash.com/photo-1556740758-90de374c12ad?w=400'
    }
  ];

  // Buscar gift cards do usuário
  const { 
    data: userCards, 
    isLoading: isLoadingUserCards,
    refetch: refetchUserCards
  } = useQuery({
    queryKey: ['userGiftCards', account],
    queryFn: () => getUserGiftCards(account || ''),
    enabled: isConnected && !!account,
  });

  const filteredCards = mockMarketplaceCards.filter(card => {
    const matchesSearch = card.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'todos' || card.category === selectedCategory;
    const matchesPrice = card.price >= priceRange.min && card.price <= priceRange.max;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const sortedCards = [...filteredCards].sort((a, b) => {
    switch (sortBy) {
      case 'price_low':
        return a.price - b.price;
      case 'price_high':
        return b.price - a.price;
      case 'recent':
        return b.dataCriacao - a.dataCriacao;
      case 'value_high':
        return b.saldoAtual - a.saldoAtual;
      default:
        return 0;
    }
  });

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/20">
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Gift Card Marketplace
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              Descubra, compre e venda gift cards NFT únicos. O maior marketplace de cartões presente descentralizado.
            </p>
            
            {/* Search Bar */}
            <div className="max-w-lg mx-auto mb-8">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  type="text"
                  placeholder="Buscar por categoria, valor ou descrição..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-12 text-lg"
                />
              </div>
            </div>
          </div>

          {/* Stats */}
          <GiftCardStats />

          {/* Main Content */}
          <Tabs defaultValue="marketplace" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8 h-12">
              <TabsTrigger value="marketplace" className="flex items-center gap-2 text-sm">
                <Store className="h-4 w-4" />
                Marketplace
              </TabsTrigger>
              <TabsTrigger value="trending" className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4" />
                Em Alta
              </TabsTrigger>
              <TabsTrigger value="my-cards" className="flex items-center gap-2 text-sm">
                <Plus className="h-4 w-4" />
                Meus Cards
              </TabsTrigger>
            </TabsList>
            
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Filters Sidebar */}
              <div className="lg:col-span-1">
                <GiftCardFilters
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  priceRange={priceRange}
                  onPriceRangeChange={setPriceRange}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                />
              </div>

              {/* Cards Grid */}
              <div className="lg:col-span-3">
                <TabsContent value="marketplace" className="mt-0">
                  <GiftCardGrid 
                    cards={sortedCards}
                    isLoading={false}
                    onCardPurchase={() => toast({
                      title: "Compra realizada!",
                      description: "Gift card adicionado à sua carteira.",
                    })}
                  />
                </TabsContent>
                
                <TabsContent value="trending" className="mt-0">
                  <GiftCardGrid 
                    cards={sortedCards.slice(0, 6)}
                    isLoading={false}
                    onCardPurchase={() => toast({
                      title: "Compra realizada!",
                      description: "Gift card adicionado à sua carteira.",
                    })}
                  />
                </TabsContent>
                
                <TabsContent value="my-cards" className="mt-0">
                  <div className="text-center py-16">
                    <Plus className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-2xl font-semibold mb-2">Seus Gift Cards</h3>
                    <p className="text-muted-foreground mb-6">
                      {isConnected 
                        ? "Conecte-se para ver seus gift cards ou crie um novo"
                        : "Conecte sua carteira para ver seus gift cards"
                      }
                    </p>
                    <Button>
                      {isConnected ? "Criar Gift Card" : "Conectar Carteira"}
                    </Button>
                  </div>
                </TabsContent>
              </div>
            </div>
          </Tabs>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default GiftCardMarketplace;
