
import { useState, useEffect } from 'react';
import { getCardDetails, getListingDetails } from '@/services/nftCardService';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CardDetails, ListingDetails } from '@/types/contracts';
import { CreditCard, DollarSign, ShieldCheck, BadgeInfo, AlertTriangle } from 'lucide-react';

interface NFTCardDetailProps {
  tokenId: number;
  isOpen: boolean;
  onClose: () => void;
}

const NFTCardDetail = ({ tokenId, isOpen, onClose }: NFTCardDetailProps) => {
  const [cardDetails, setCardDetails] = useState<CardDetails | null>(null);
  const [listingDetails, setListingDetails] = useState<ListingDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!isOpen) return;
      
      setIsLoading(true);
      setError(null);
      
      try {
        const details = await getCardDetails(tokenId);
        setCardDetails(details);
        
        try {
          const listing = await getListingDetails(tokenId);
          if (listing.isListed) {
            setListingDetails(listing);
          } else {
            setListingDetails(null);
          }
        } catch (listingError) {
          console.warn("Erro ao obter detalhes da listagem:", listingError);
          setListingDetails(null);
        }
      } catch (error) {
        console.error("Erro ao obter detalhes do cartão:", error);
        setError("Não foi possível carregar os detalhes deste cartão.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetails();
  }, [tokenId, isOpen]);

  const getCardTypeColor = (cardType: string) => {
    switch (cardType.toLowerCase()) {
      case 'standard':
        return 'bg-blue-500';
      case 'premium':
        return 'bg-amber-500';
      case 'platinum':
        return 'bg-zinc-700';
      default:
        return 'bg-primary';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Cartão NFT #{tokenId}
          </DialogTitle>
          <DialogDescription>
            Detalhes completos do cartão pré-pago NFT
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="py-6 flex justify-center">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"></div>
          </div>
        ) : error ? (
          <div className="py-6 text-center">
            <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-2" />
            <p className="text-destructive">{error}</p>
          </div>
        ) : cardDetails ? (
          <div className="py-2">
            <div className={`h-36 rounded-md flex flex-col items-center justify-center mb-6 ${getCardTypeColor(cardDetails.cardType)} text-white`}>
              <CreditCard className="h-16 w-16 mb-2" />
              <p className="text-lg font-semibold uppercase">{cardDetails.cardType}</p>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1 flex items-center">
                  <BadgeInfo className="h-4 w-4 mr-1" />
                  Informações do Cartão
                </h4>
                <Separator className="mb-3" />
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground">Tipo</p>
                    <p className="font-medium">{cardDetails.cardType}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Status</p>
                    <Badge variant={cardDetails.active ? "outline" : "destructive"}>
                      {cardDetails.active ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Saldo</p>
                    <p className="font-medium">{cardDetails.balance} ETH</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Limite</p>
                    <p className="font-medium">{cardDetails.limit} ETH</p>
                  </div>
                </div>
              </div>

              {listingDetails && (
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground mb-1 flex items-center">
                    <DollarSign className="h-4 w-4 mr-1" />
                    Informações da Venda
                  </h4>
                  <Separator className="mb-3" />
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Preço</p>
                      <p className="font-medium">{listingDetails.price} ETH</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Vendedor</p>
                      <p className="font-medium truncate">
                        {listingDetails.seller.substring(0, 6)}...{listingDetails.seller.substring(38)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h4 className="text-sm font-medium text-muted-foreground mb-1 flex items-center">
                  <ShieldCheck className="h-4 w-4 mr-1" />
                  Segurança
                </h4>
                <Separator className="mb-3" />
                <p className="text-xs text-muted-foreground mb-1">
                  Este cartão NFT é verificado pelo contrato inteligente NFTPay, garantindo
                  sua autenticidade e segurança em todas as transações.
                </p>
              </div>
            </div>
          </div>
        ) : null}

        <DialogFooter>
          <Button onClick={onClose}>Fechar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NFTCardDetail;
