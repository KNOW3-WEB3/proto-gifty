
import { useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { toast } from '@/hooks/use-toast';
import { 
  ShoppingCart, 
  Eye, 
  Heart, 
  MoreVertical,
  Clock,
  TrendingUp,
  Gift
} from 'lucide-react';
import GiftCardDetailModal from './GiftCardDetailModal';

interface GiftCard {
  tokenId: number;
  owner: string;
  price: number;
  category: string;
  saldoAtual: number;
  valorInicial: number;
  dataCriacao: number;
  isListed: boolean;
  imageUrl?: string;
}

interface GiftCardGridProps {
  cards: GiftCard[];
  isLoading: boolean;
  onCardPurchase: (tokenId: number) => void;
}

const GiftCardGrid = ({ cards, isLoading, onCardPurchase }: GiftCardGridProps) => {
  const { account, isConnected } = useWeb3();
  const [selectedCard, setSelectedCard] = useState<GiftCard | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [favorites, setFavorites] = useState<Set<number>>(new Set());

  const getCategoryColor = (category: string) => {
    const colors = {
      alimentacao: 'bg-orange-500',
      entretenimento: 'bg-purple-500',
      compras: 'bg-blue-500',
      servicos: 'bg-green-500'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-500';
  };

  const getCategoryName = (category: string) => {
    const names = {
      alimentacao: 'Alimentação',
      entretenimento: 'Entretenimento',
      compras: 'Compras',
      servicos: 'Serviços'
    };
    return names[category as keyof typeof names] || category;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pt-BR');
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const usagePercentage = (used: number, total: number) => {
    return Math.round(((total - used) / total) * 100);
  };

  const toggleFavorite = (tokenId: number) => {
    const newFavorites = new Set(favorites);
    if (newFavorites.has(tokenId)) {
      newFavorites.delete(tokenId);
    } else {
      newFavorites.add(tokenId);
    }
    setFavorites(newFavorites);
  };

  const handlePurchase = (card: GiftCard) => {
    if (!isConnected) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para comprar este gift card.",
        variant: "destructive",
      });
      return;
    }

    if (card.owner.toLowerCase() === account?.toLowerCase()) {
      toast({
        title: "Não é possível comprar",
        description: "Você não pode comprar seu próprio gift card.",
        variant: "destructive",
      });
      return;
    }

    onCardPurchase(card.tokenId);
  };

  const handleViewDetails = (card: GiftCard) => {
    setSelectedCard(card);
    setIsModalOpen(true);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="overflow-hidden animate-pulse">
            <div className="h-48 bg-muted" />
            <CardContent className="p-4">
              <div className="space-y-3">
                <div className="h-4 bg-muted rounded" />
                <div className="h-4 bg-muted rounded w-2/3" />
                <div className="h-8 bg-muted rounded" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (cards.length === 0) {
    return (
      <div className="text-center py-16">
        <Gift className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-2xl font-semibold mb-2">Nenhum gift card encontrado</h3>
        <p className="text-muted-foreground">
          Tente ajustar os filtros ou buscar por outros termos.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card) => (
          <Card 
            key={card.tokenId} 
            className="group overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border-muted/40"
          >
            {/* Card Image */}
            <div className="relative h-48 overflow-hidden">
              <img
                src={card.imageUrl || `https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&q=80`}
                alt={`Gift Card #${card.tokenId}`}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              
              {/* Category Badge */}
              <Badge 
                className={`absolute top-3 left-3 ${getCategoryColor(card.category)} text-white border-0`}
              >
                {getCategoryName(card.category)}
              </Badge>

              {/* Favorite Button */}
              <Button
                variant="ghost"
                size="icon"
                className="absolute top-3 right-3 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white"
                onClick={() => toggleFavorite(card.tokenId)}
              >
                <Heart 
                  className={`h-4 w-4 ${favorites.has(card.tokenId) ? 'fill-red-500 text-red-500' : ''}`} 
                />
              </Button>

              {/* Card Info Overlay */}
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <h3 className="font-bold text-lg mb-1">Gift Card #{card.tokenId}</h3>
                <p className="text-sm opacity-90">Por {formatAddress(card.owner)}</p>
              </div>
            </div>

            <CardContent className="p-4">
              {/* Value Info */}
              <div className="mb-4">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Saldo Disponível</span>
                  <span className="font-bold text-lg text-primary">
                    R$ {card.saldoAtual.toLocaleString('pt-BR')}
                  </span>
                </div>
                
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-muted-foreground">
                    Valor Original: R$ {card.valorInicial.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-xs text-green-600 font-medium">
                    {usagePercentage(card.saldoAtual, card.valorInicial)}% disponível
                  </span>
                </div>

                <Progress 
                  value={usagePercentage(card.saldoAtual, card.valorInicial)} 
                  className="h-2"
                />
              </div>

              {/* Price and Date */}
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-1 text-sm text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  {formatDate(card.dataCriacao)}
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">
                    {card.price} ETH
                  </div>
                  <div className="text-xs text-muted-foreground">
                    ≈ ${(card.price * 2000).toFixed(0)} USD
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleViewDetails(card)}
                >
                  <Eye className="h-4 w-4 mr-1" />
                  Ver Detalhes
                </Button>
                <Button
                  size="sm"
                  className="flex-1"
                  onClick={() => handlePurchase(card)}
                  disabled={card.owner.toLowerCase() === account?.toLowerCase()}
                >
                  <ShoppingCart className="h-4 w-4 mr-1" />
                  Comprar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Detail Modal */}
      {selectedCard && (
        <GiftCardDetailModal
          card={selectedCard}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedCard(null);
          }}
          onPurchase={() => handlePurchase(selectedCard)}
        />
      )}
    </>
  );
};

export default GiftCardGrid;
