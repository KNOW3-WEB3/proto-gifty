
import React, { useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from '@/components/ui/use-toast';
import { 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Wallet,
  ShoppingBag,
  Gift,
  Verified
} from 'lucide-react';

interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
  isNFT: boolean;
  balance: number;
}

interface ShoppingCartProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (id: number) => void;
  onUpdateQuantity: (id: number, quantity: number) => void;
}

const ShoppingCart = ({ 
  isOpen, 
  onClose, 
  cartItems, 
  onRemoveItem, 
  onUpdateQuantity 
}: ShoppingCartProps) => {
  const { account, isConnected } = useWeb3();
  const [isProcessingCheckout, setIsProcessingCheckout] = useState(false);

  const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = subtotal * 0.05; // 5% tax
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (!isConnected) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para finalizar a compra.",
        variant: "destructive",
      });
      return;
    }

    if (cartItems.length === 0) {
      toast({
        title: "Carrinho vazio",
        description: "Adicione itens ao carrinho antes de finalizar a compra.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessingCheckout(true);

    try {
      // Simulação do processo de checkout
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      toast({
        title: "Compra realizada com sucesso!",
        description: `${cartItems.length} item(s) foram transferidos para sua carteira.`,
      });

      // Limpar carrinho após sucesso
      cartItems.forEach(item => onRemoveItem(item.id));
      onClose();
    } catch (error) {
      toast({
        title: "Erro na compra",
        description: "Ocorreu um erro ao processar sua compra. Tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsProcessingCheckout(false);
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-lg flex flex-col">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            Carrinho de Compras
            {cartItems.length > 0 && (
              <Badge variant="secondary">{cartItems.length} item(s)</Badge>
            )}
          </SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto py-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-16">
              <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Carrinho vazio</h3>
              <p className="text-muted-foreground">
                Adicione alguns NFT Gift Cards para começar suas compras.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-4">
                    <div className="flex gap-3">
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium text-sm line-clamp-2">{item.name}</h4>
                            <div className="flex items-center gap-1 mt-1">
                              {item.isNFT && (
                                <Badge variant="outline" className="text-xs">
                                  <Verified className="h-3 w-3 mr-1" />
                                  NFT
                                </Badge>
                              )}
                              <span className="text-xs text-muted-foreground">
                                R$ {item.balance} saldo
                              </span>
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onRemoveItem(item.id)}
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => onUpdateQuantity(item.id, Math.max(1, item.quantity - 1))}
                              className="h-8 w-8 p-0"
                            >
                              <Minus className="h-3 w-3" />
                            </Button>
                            <span className="w-8 text-center text-sm">{item.quantity}</span>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
                              className="h-8 w-8 p-0"
                            >
                              <Plus className="h-3 w-3" />
                            </Button>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-sm">
                              {(item.price * item.quantity).toFixed(4)} ETH
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {item.price.toFixed(4)} ETH cada
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="border-t pt-4 space-y-4">
            {/* Summary */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span>{subtotal.toFixed(4)} ETH</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Taxa de rede</span>
                <span>{tax.toFixed(4)} ETH</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{total.toFixed(4)} ETH</span>
              </div>
            </div>

            {/* Wallet Info */}
            {isConnected && (
              <div className="bg-muted/50 rounded-lg p-3">
                <div className="flex items-center gap-2 text-sm">
                  <Wallet className="h-4 w-4" />
                  <span className="text-muted-foreground">Carteira conectada:</span>
                </div>
                <div className="text-sm font-medium truncate">
                  {account}
                </div>
              </div>
            )}

            {/* Checkout Button */}
            <Button 
              className="w-full" 
              size="lg"
              onClick={handleCheckout}
              disabled={!isConnected || isProcessingCheckout}
            >
              {isProcessingCheckout ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processando...
                </>
              ) : isConnected ? (
                <>
                  <CreditCard className="h-4 w-4 mr-2" />
                  Finalizar Compra
                </>
              ) : (
                <>
                  <Wallet className="h-4 w-4 mr-2" />
                  Conectar Carteira
                </>
              )}
            </Button>

            {!isConnected && (
              <p className="text-xs text-center text-muted-foreground">
                Conecte sua carteira Web3 para finalizar a compra
              </p>
            )}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};

export default ShoppingCart;
