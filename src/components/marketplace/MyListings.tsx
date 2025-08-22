
import { useState, useEffect } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { 
  getCardDetails, 
  listCardForSale, 
  cancelCardListing, 
  getListingDetails 
} from '@/services/nftCardService';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/components/ui/use-toast';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  CreditCard, 
  Tag, 
  AlertCircle, 
  DollarSign, 
  XCircle 
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import NFTCardDetail from './NFTCardDetail';
import { CardDetails, ListingDetails } from '@/types/contracts';

interface MyListingsProps {
  cardIds: number[];
  isLoading: boolean;
  isError: boolean;
  onTransactionComplete: () => void;
}

interface CardWithDetails {
  tokenId: number;
  details: CardDetails;
  listing?: ListingDetails;
}

const MyListings = ({ cardIds, isLoading, isError, onTransactionComplete }: MyListingsProps) => {
  const { account } = useWeb3();
  const [cardsWithDetails, setCardsWithDetails] = useState<CardWithDetails[]>([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isListDialogOpen, setIsListDialogOpen] = useState(false);
  const [listingPrice, setListingPrice] = useState('');
  const [cardToList, setCardToList] = useState<number | null>(null);
  const [processingAction, setProcessingAction] = useState<number | null>(null);

  useEffect(() => {
    const fetchCardDetails = async () => {
      if (!cardIds.length) return;
      
      setIsLoadingDetails(true);
      try {
        const detailsPromises = cardIds.map(async (tokenId) => {
          const details = await getCardDetails(tokenId);
          let listing = undefined;
          
          try {
            const listingDetails = await getListingDetails(tokenId);
            if (listingDetails.isListed) {
              listing = listingDetails;
            }
          } catch (error) {
            console.warn(`Erro ao obter detalhes da listagem para token ${tokenId}:`, error);
          }
          
          return { tokenId, details, listing };
        });
        
        const results = await Promise.all(detailsPromises);
        setCardsWithDetails(results);
      } catch (error) {
        console.error("Erro ao buscar detalhes dos cartões:", error);
        toast({
          title: "Erro ao carregar cartões",
          description: "Ocorreu um erro ao buscar os detalhes dos seus cartões.",
          variant: "destructive",
        });
      } finally {
        setIsLoadingDetails(false);
      }
    };

    fetchCardDetails();
  }, [cardIds]);

  const handleViewDetails = (tokenId: number) => {
    setSelectedCard(tokenId);
    setIsDialogOpen(true);
  };

  const handleOpenListDialog = (tokenId: number) => {
    setCardToList(tokenId);
    setListingPrice('');
    setIsListDialogOpen(true);
  };

  const handleListCard = async () => {
    if (!cardToList) return;
    
    const price = parseFloat(listingPrice);
    if (isNaN(price) || price <= 0) {
      toast({
        title: "Preço inválido",
        description: "Por favor, insira um preço válido maior que zero.",
        variant: "destructive",
      });
      return;
    }
    
    try {
      setProcessingAction(cardToList);
      await listCardForSale(cardToList, price);
      
      toast({
        title: "Cartão listado com sucesso!",
        description: `Seu cartão NFT #${cardToList} foi listado à venda por ${price} ETH.`,
      });
      
      setIsListDialogOpen(false);
      onTransactionComplete();
    } catch (error) {
      console.error("Erro ao listar cartão:", error);
      toast({
        title: "Erro ao listar cartão",
        description: "Ocorreu um erro ao tentar listar seu cartão para venda.",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(null);
    }
  };

  const handleCancelListing = async (tokenId: number) => {
    try {
      setProcessingAction(tokenId);
      await cancelCardListing(tokenId);
      
      toast({
        title: "Listagem cancelada",
        description: `A listagem do seu cartão NFT #${tokenId} foi cancelada com sucesso.`,
      });
      
      onTransactionComplete();
    } catch (error) {
      console.error("Erro ao cancelar listagem:", error);
      toast({
        title: "Erro ao cancelar listagem",
        description: "Ocorreu um erro ao tentar cancelar a listagem do seu cartão.",
        variant: "destructive",
      });
    } finally {
      setProcessingAction(null);
    }
  };

  if (isLoading || isLoadingDetails) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3].map((i) => (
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
        <h3 className="text-xl font-semibold mb-2">Erro ao carregar seus cartões</h3>
        <p className="text-muted-foreground mb-6">
          Não foi possível carregar seus cartões NFT.
        </p>
        <Button onClick={onTransactionComplete}>Tentar novamente</Button>
      </div>
    );
  }

  if (cardIds.length === 0 || cardsWithDetails.length === 0) {
    return (
      <div className="text-center py-16">
        <CreditCard className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold mb-2">Você não possui cartões NFT</h3>
        <p className="text-muted-foreground mb-4">
          Você ainda não possui nenhum cartão NFT em sua carteira.
        </p>
        <p className="text-sm text-muted-foreground">
          Compre um cartão no marketplace ou entre em contato para solicitar a criação de um novo cartão.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cardsWithDetails.map((card) => (
          <Card key={card.tokenId} className="overflow-hidden card-hover">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                <span>Cartão NFT #{card.tokenId}</span>
                {card.listing?.isListed && (
                  <Badge variant="secondary" className="ml-auto">À venda</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-32 bg-gradient-to-r from-primary/20 to-primary/5 rounded-md flex items-center justify-center mb-4">
                <CreditCard className="h-16 w-16 text-primary/70" />
              </div>
              <div className="space-y-1 mb-3">
                <p className="text-sm flex justify-between">
                  <span className="text-muted-foreground">Tipo:</span>
                  <Badge variant="outline">
                    {card.details.cardType}
                  </Badge>
                </p>
                <p className="text-sm flex justify-between">
                  <span className="text-muted-foreground">Saldo:</span>
                  <span className="font-medium">{card.details.balance} ETH</span>
                </p>
                <p className="text-sm flex justify-between">
                  <span className="text-muted-foreground">Status:</span>
                  <Badge variant={card.details.active ? "secondary" : "destructive"}>
                    {card.details.active ? 'Ativo' : 'Inativo'}
                  </Badge>
                </p>
                {card.listing?.isListed && (
                  <p className="text-sm flex justify-between">
                    <span className="text-muted-foreground">Preço de venda:</span>
                    <Badge variant="outline" className="font-semibold">
                      {card.listing.price} ETH
                    </Badge>
                  </p>
                )}
              </div>
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => handleViewDetails(card.tokenId)}
              >
                Detalhes
              </Button>
              
              {card.listing?.isListed ? (
                <Button 
                  variant="destructive"
                  className="flex-1"
                  onClick={() => handleCancelListing(card.tokenId)}
                  disabled={processingAction === card.tokenId}
                >
                  {processingAction === card.tokenId ? (
                    'Processando...'
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 mr-2" />
                      Cancelar venda
                    </>
                  )}
                </Button>
              ) : (
                <Button 
                  className="flex-1"
                  onClick={() => handleOpenListDialog(card.tokenId)}
                  disabled={!card.details.active}
                >
                  <DollarSign className="h-4 w-4 mr-2" />
                  Vender
                </Button>
              )}
            </CardFooter>
          </Card>
        ))}
      </div>

      {/* Diálogo para listar cartão à venda */}
      <Dialog open={isListDialogOpen} onOpenChange={setIsListDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Listar cartão para venda</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground mb-4">
              Definir o preço de venda para o Cartão NFT #{cardToList}
            </p>
            <div className="flex items-center">
              <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
              <Input
                type="number"
                placeholder="Preço em ETH"
                value={listingPrice}
                onChange={(e) => setListingPrice(e.target.value)}
                step="0.01"
                min="0"
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setIsListDialogOpen(false)}
            >
              Cancelar
            </Button>
            <Button 
              onClick={handleListCard}
              disabled={!listingPrice || processingAction === cardToList}
            >
              {processingAction === cardToList ? 'Processando...' : 'Listar para venda'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Diálogo para detalhes do cartão */}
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

export default MyListings;
