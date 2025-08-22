import { useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  ShoppingCart, 
  Heart, 
  Share2, 
  Clock, 
  User, 
  Gift,
  TrendingUp,
  Eye,
  ExternalLink,
  Loader2
} from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import { purchaseCard } from '@/services/marketplaceService';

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

interface GiftCardDetailModalProps {
  card: GiftCard;
  isOpen: boolean;
  onClose: () => void;
  onPurchase: () => void;
}

const GiftCardDetailModal = ({ card, isOpen, onClose, onPurchase }: GiftCardDetailModalProps) => {
  const { account, isConnected } = useWeb3();
  const [isFavorited, setIsFavorited] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);

  const getCategoryName = (category: string) => {
    const names = {
      alimentacao: 'Alimentação',
      entretenimento: 'Entretenimento',
      compras: 'Compras',
      servicos: 'Serviços'
    };
    return names[category as keyof typeof names] || category;
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const usagePercentage = (used: number, total: number) => {
    return Math.round(((total - used) / total) * 100);
  };

  const isOwner = card.owner.toLowerCase() === account?.toLowerCase();

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    toast({
      title: "Link copiado!",
      description: "Link do gift card copiado para a área de transferência.",
    });
  };

  const handleFavorite = () => {
    setIsFavorited(!isFavorited);
    toast({
      title: isFavorited ? "Removido dos favoritos" : "Adicionado aos favoritos",
      description: `Gift Card #${card.tokenId} ${isFavorited ? 'removido dos' : 'adicionado aos'} seus favoritos.`,
    });
  };

  const handlePurchase = async () => {
    if (!isConnected) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para comprar este gift card.",
        variant: "destructive",
      });
      return;
    }

    if (isOwner) {
      toast({
        title: "Não é possível comprar",
        description: "Você não pode comprar seu próprio gift card.",
        variant: "destructive",
      });
      return;
    }

    setIsPurchasing(true);
    
    try {
      await purchaseCard(card.tokenId, card.price);
      
      toast({
        title: "Compra realizada com sucesso!",
        description: `Gift Card #${card.tokenId} foi adicionado à sua carteira.`,
      });
      
      onPurchase();
      onClose();
    } catch (error) {
      console.error("Erro ao comprar gift card:", error);
      toast({
        title: "Erro na compra",
        description: "Não foi possível completar a compra. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsPurchasing(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-lg overflow-hidden">
              <img
                src={card.imageUrl || `https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80`}
                alt={`Gift Card #${card.tokenId}`}
                className="w-full h-full object-cover"
              />
              <Badge className="absolute top-4 left-4 bg-black/80 text-white">
                #{card.tokenId}
              </Badge>
            </div>
            
            {/* Quick Actions */}
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleFavorite}>
                <Heart className={`h-4 w-4 mr-2 ${isFavorited ? 'fill-red-500 text-red-500' : ''}`} />
                {isFavorited ? 'Favorito' : 'Favoritar'}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Compartilhar
              </Button>
              <Button variant="outline" size="sm">
                <ExternalLink className="h-4 w-4 mr-2" />
                Ver no Polygon
              </Button>
            </div>
          </div>

          {/* Details Section */}
          <div className="space-y-6">
            <DialogHeader>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">
                  {getCategoryName(card.category)}
                </Badge>
                <Badge variant="outline">
                  <Eye className="h-3 w-3 mr-1" />
                  245 visualizações
                </Badge>
              </div>
              <DialogTitle className="text-2xl">
                Gift Card #{card.tokenId}
              </DialogTitle>
              <DialogDescription className="text-base">
                Cartão presente NFT com saldo disponível para uso
              </DialogDescription>
            </DialogHeader>

            {/* Owner Info */}
            <div className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
              <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Proprietário</p>
                <p className="font-medium">{formatAddress(card.owner)}</p>
              </div>
              {isOwner && (
                <Badge variant="secondary" className="ml-auto">
                  Seu card
                </Badge>
              )}
            </div>

            {/* Value Information */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-muted-foreground">Saldo Disponível</span>
                  <span className="text-2xl font-bold text-primary">
                    R$ {card.saldoAtual.toLocaleString('pt-BR')}
                  </span>
                </div>
                
                <div className="flex justify-between items-center mb-3">
                  <span className="text-sm text-muted-foreground">
                    Valor Original: R$ {card.valorInicial.toLocaleString('pt-BR')}
                  </span>
                  <span className="text-sm text-green-600 font-medium">
                    {usagePercentage(card.saldoAtual, card.valorInicial)}% disponível
                  </span>
                </div>

                <Progress 
                  value={usagePercentage(card.saldoAtual, card.valorInicial)} 
                  className="h-3"
                />
              </div>

              <Separator />

              {/* Price */}
              <div className="text-center p-6 bg-primary/5 rounded-lg">
                <p className="text-sm text-muted-foreground mb-1">Preço</p>
                <p className="text-4xl font-bold text-primary mb-1">
                  {card.price} ETH
                </p>
                <p className="text-sm text-muted-foreground">
                  ≈ ${(card.price * 2000).toFixed(0)} USD
                </p>
              </div>
            </div>

            {/* Metadata */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Data de Criação</span>
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{formatDate(card.dataCriacao)}</span>
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Status</span>
                <Badge variant="secondary">
                  À venda
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Blockchain</span>
                <span className="text-sm">Polygon</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              {!isOwner && (
                <Button 
                  className="w-full h-12 text-lg" 
                  onClick={handlePurchase}
                  disabled={!isConnected || isPurchasing}
                >
                  {isPurchasing ? (
                    <>
                      <Loader2 className="h-5 w-5 mr-2 animate-spin" />
                      Processando compra...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-5 w-5 mr-2" />
                      {!isConnected ? 'Conecte sua carteira' : 'Comprar Gift Card'}
                    </>
                  )}
                </Button>
              )}
              
              {isOwner && (
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Gift className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                  <p className="text-sm text-muted-foreground">
                    Este é o seu gift card
                  </p>
                </div>
              )}

              <Button variant="outline" className="w-full">
                <TrendingUp className="h-4 w-4 mr-2" />
                Fazer uma oferta
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GiftCardDetailModal;
