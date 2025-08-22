
import { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from '@/components/ui/use-toast';
import { useQuery } from '@tanstack/react-query';
import { getActiveListings, getUserCards } from '@/services/nftCardService';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductGrid from '@/components/marketplace/ProductGrid';
import CategoryFilter from '@/components/marketplace/CategoryFilter';
import ShoppingCart from '@/components/marketplace/ShoppingCart';
import SearchBar from '@/components/marketplace/SearchBar';
import MarketplaceStats from '@/components/marketplace/MarketplaceStats';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { ShoppingCart as CartIcon, Store, TrendingUp, Sparkles } from 'lucide-react';

const Marketplace = () => {
  const { account, isConnected } = useWeb3();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('todos');
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });
  const [sortBy, setSortBy] = useState('recent');
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Mock data para produtos/NFTs
  const mockProducts = [
    {
      id: 1,
      name: "Gift Card Premium Alimentação",
      price: 0.05,
      originalPrice: 0.08,
      image: "https://images.unsplash.com/photo-1567620905732-2d1ec7ab7445?w=400",
      category: "alimentacao",
      seller: "0x1234...5678",
      rating: 4.8,
      reviews: 245,
      isNFT: true,
      balance: 250,
      originalBalance: 500,
      discount: 37
    },
    {
      id: 2,
      name: "NFT Card Entretenimento",
      price: 0.12,
      originalPrice: 0.15,
      image: "https://images.unsplash.com/photo-1489599611748-ebdea1b87e96?w=400",
      category: "entretenimento",
      seller: "0x8765...4321",
      rating: 4.9,
      reviews: 189,
      isNFT: true,
      balance: 300,
      originalBalance: 400,
      discount: 20
    },
    {
      id: 3,
      name: "Cartão Compras Shopping",
      price: 0.08,
      originalPrice: 0.10,
      image: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400",
      category: "compras",
      seller: "0x9999...1111",
      rating: 4.7,
      reviews: 312,
      isNFT: true,
      balance: 800,
      originalBalance: 1000,
      discount: 20
    },
    {
      id: 4,
      name: "Gift Card Serviços",
      price: 0.06,
      originalPrice: 0.08,
      image: "https://images.unsplash.com/photo-1556740758-90de374c12ad?w=400",
      category: "servicos",
      seller: "0x2222...3333",
      rating: 4.6,
      reviews: 158,
      isNFT: true,
      balance: 180,
      originalBalance: 200,
      discount: 25
    }
  ];

  const { 
    data: activeListings, 
    isLoading: isLoadingListings,
    refetch: refetchListings
  } = useQuery({
    queryKey: ['activeListings'],
    queryFn: getActiveListings,
    enabled: isConnected,
  });

  const { 
    data: userCards, 
    isLoading: isLoadingUserCards,
    refetch: refetchUserCards
  } = useQuery({
    queryKey: ['userCards', account],
    queryFn: () => getUserCards(account || ''),
    enabled: isConnected && !!account,
  });

  const filteredProducts = mockProducts.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'todos' || product.category === selectedCategory;
    const matchesPrice = product.price >= priceRange.min && product.price <= priceRange.max;
    return matchesSearch && matchesCategory && matchesPrice;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'price_low':
        return a.price - b.price;
      case 'price_high':
        return b.price - a.price;
      case 'rating':
        return b.rating - a.rating;
      case 'discount':
        return b.discount - a.discount;
      default:
        return 0;
    }
  });

  const addToCart = (product) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...product, quantity: 1 }];
    });
    toast({
      title: "Adicionado ao carrinho!",
      description: `${product.name} foi adicionado ao seu carrinho.`,
    });
  };

  const removeFromCart = (productId) => {
    setCartItems(prev => prev.filter(item => item.id !== productId));
  };

  const handleRefreshData = () => {
    refetchListings();
    refetchUserCards();
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background to-muted/20">
      <Header />
      
      <main className="flex-grow pt-24 pb-16">
        <div className="container mx-auto px-4">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              NFTPay Marketplace
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
              O maior marketplace de NFT Gift Cards do mundo. Compre, venda e troque cartões presente com segurança blockchain.
            </p>
            
            {/* Search and Cart */}
            <div className="flex items-center justify-between max-w-4xl mx-auto mb-8">
              <div className="flex-1 mr-4">
                <SearchBar 
                  searchTerm={searchTerm}
                  onSearchChange={setSearchTerm}
                />
              </div>
              <Button 
                variant="outline" 
                size="lg"
                onClick={() => setIsCartOpen(true)}
                className="relative"
              >
                <CartIcon className="h-5 w-5 mr-2" />
                Carrinho
                {cartItems.length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs">
                    {cartItems.length}
                  </span>
                )}
              </Button>
            </div>
          </div>

          {/* Stats */}
          <MarketplaceStats />

          {/* Main Content */}
          <Tabs defaultValue="marketplace" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8 h-12">
              <TabsTrigger value="marketplace" className="flex items-center gap-2 text-sm">
                <Store className="h-4 w-4" />
                Marketplace
              </TabsTrigger>
              <TabsTrigger value="trending" className="flex items-center gap-2 text-sm">
                <TrendingUp className="h-4 w-4" />
                Em Alta
              </TabsTrigger>
              <TabsTrigger value="nft-collection" className="flex items-center gap-2 text-sm">
                <Sparkles className="h-4 w-4" />
                Coleções NFT
              </TabsTrigger>
              <TabsTrigger value="my-items" className="flex items-center gap-2 text-sm">
                <CartIcon className="h-4 w-4" />
                Meus Itens
              </TabsTrigger>
            </TabsList>
            
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
              {/* Filters Sidebar */}
              <div className="lg:col-span-1">
                <CategoryFilter
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  priceRange={priceRange}
                  onPriceRangeChange={setPriceRange}
                  sortBy={sortBy}
                  onSortChange={setSortBy}
                />
              </div>

              {/* Products Grid */}
              <div className="lg:col-span-4">
                <TabsContent value="marketplace" className="mt-0">
                  <ProductGrid 
                    products={sortedProducts}
                    isLoading={isLoadingListings}
                    onAddToCart={addToCart}
                    onBuyNow={(product) => {
                      addToCart(product);
                      setIsCartOpen(true);
                    }}
                  />
                </TabsContent>
                
                <TabsContent value="trending" className="mt-0">
                  <ProductGrid 
                    products={sortedProducts.slice(0, 8)}
                    isLoading={false}
                    onAddToCart={addToCart}
                    onBuyNow={(product) => {
                      addToCart(product);
                      setIsCartOpen(true);
                    }}
                  />
                </TabsContent>
                
                <TabsContent value="nft-collection" className="mt-0">
                  <ProductGrid 
                    products={sortedProducts.filter(p => p.isNFT)}
                    isLoading={false}
                    onAddToCart={addToCart}
                    onBuyNow={(product) => {
                      addToCart(product);
                      setIsCartOpen(true);
                    }}
                  />
                </TabsContent>
                
                <TabsContent value="my-items" className="mt-0">
                  <div className="text-center py-16">
                    <Store className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-2xl font-semibold mb-2">Seus Itens</h3>
                    <p className="text-muted-foreground mb-6">
                      {isConnected 
                        ? "Seus NFTs e gift cards aparecerão aqui"
                        : "Conecte sua carteira para ver seus itens"
                      }
                    </p>
                    <Button onClick={handleRefreshData}>
                      {isConnected ? "Atualizar Itens" : "Conectar Carteira"}
                    </Button>
                  </div>
                </TabsContent>
              </div>
            </div>
          </Tabs>
        </div>
      </main>
      
      {/* Shopping Cart Sidebar */}
      <ShoppingCart 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        onRemoveItem={removeFromCart}
        onUpdateQuantity={(id, quantity) => {
          setCartItems(prev => 
            prev.map(item => 
              item.id === id ? { ...item, quantity } : item
            )
          );
        }}
      />
      
      <Footer />
    </div>
  );
};

export default Marketplace;
