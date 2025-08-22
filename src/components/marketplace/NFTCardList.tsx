
import { useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { purchaseCard, getCardDetails } from '@/services/nftCardService';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { CreditCard, Tag, AlertCircle } from 'lucide-react';
import NFTCardDetail from './NFTCardDetail';

interface NFTCardListProps {
  listings: Array<{
    tokenId: number;
    price: number;
    seller: string;
  }>;
  isLoading: boolean;
  isError: boolean;
  onTransactionComplete: () => void;
}

const NFTCardList = ({ listings, isLoading, isError, onTransactionComplete }: NFTCardListProps) => {
  const { account } = useWeb3();
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [processingPurchase, setProcessingPurchase] = useState<number | null>(null);

  const handlePurchase = async (tokenId: number, price: number) => {
    if (!account) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para comprar este cartão.",
        variant: "destructive",
      });
      return;
    }

    try {
      setProcessingPurchase(tokenId);
      await purchaseCard(tokenId, price);
      
      toast({
        title: "Compra realizada com sucesso!",
        description: `Você adquiriu o cartão NFT #${tokenId}.`,
      });
      
      onTransactionComplete();
    } catch (error) {
      console.error("Erro ao comprar cartão:", error);
      toast({
        title: "Erro na compra",
        description: "Ocorreu um erro ao tentar comprar este cartão.",
        variant: "destructive",
      });
    } finally {
      setProcessingPurchase(null);
    }
  };

  const handleViewDetails = async (tokenId: number) => {
    setSelectedCard(tokenId);
    setIsDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <Card key={i} className="overflow-hidden">
            <CardHeader className="pb-2">
              <Skeleton className="h-6 w-3/4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full mb-4" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </CardContent>
            <CardFooter>
              <Skeleton className="h-10 w-full" />
            </CardFooter>
          </Card>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-center py-10">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h3 className="text-xl font-semibold mb-2">Erro ao carregar listagens</h3>
        <p className="text-muted-foreground mb-6">
          Não foi possível carregar as listagens do marketplace.
        </p>
        <Button onClick={onTransactionComplete}>Tentar novamente</Button>
      </div>
    );
  }

  if (listings.length === 0) {
    return (
      <div className="text-center py-16">
        <Tag className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">Nenhuma listagem encontrada</h3>
        <p className="text-muted-foreground mb-4">
          No momento não há cartões NFT disponíveis para compra no marketplace.
        </p>
        <p className="text-sm text-muted-foreground">
          Volte mais tarde ou crie seu próprio cartão para listar à venda.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {listings.map((listing) => (
          <Card key={listing.tokenId} className="overflow-hidden card-hover">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                <span>Cartão NFT #{listing.tokenId}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5 rounded-md flex items-center justify-center mb-4">
                <CreditCard className="h-16 w-16 text-primary/70" />
              </div>
              <div className="space-y-1 mb-3">
                <p className="text-sm flex justify-between">
                  <span className="text-muted-foreground">Vendedor:</span>
                  <span className="font-medium truncate max-w-[180px]">
                    {listing.seller.substring(0, 6)}...{listing.seller.substring(38)}
                  </span>
                </p>
                <p className="text-sm flex justify-between">
                  <span className="text-muted-foreground">Preço:</span>
                  <Badge variant="outline" className="font-semibold">
                    {listing.price} ETH
                  </Badge>
                </p>
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => handleViewDetails(listing.tokenId)}
              >
                Detalhes
              </Button>
              <Button 
                className="flex-1"
                onClick={() => handlePurchase(listing.tokenId, listing.price)}
                disabled={processingPurchase === listing.tokenId || listing.seller.toLowerCase() === account?.toLowerCase()}
              >
                {processingPurchase === listing.tokenId ? 'Processando...' : 'Comprar'}
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>

      {selectedCard !== null && (
        <NFTCardDetail
          tokenId={selectedCard}
          isOpen={isDialogOpen}
          onClose={() => {
            setIsDialogOpen(false);
            setSelectedCard(null);
          }}
        />
      )}
    </>
  );
};

export default NFTCardList;
