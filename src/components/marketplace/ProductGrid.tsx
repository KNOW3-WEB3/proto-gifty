
import React from 'react';
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Star, 
  ShoppingCart, 
  Zap, 
  Eye,
  Heart,
  Verified,
  TrendingUp
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  seller: string;
  rating: number;
  reviews: number;
  isNFT: boolean;
  balance: number;
  originalBalance: number;
  discount?: number;
}

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

const ProductGrid = ({ products, isLoading, onAddToCart, onBuyNow }: ProductGridProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 12 }).map((_, index) => (
          <Card key={index} className="overflow-hidden">
            <Skeleton className="h-48 w-full" />
            <CardContent className="p-4">
              <Skeleton className="h-4 w-3/4 mb-2" />
              <Skeleton className="h-4 w-1/2 mb-2" />
              <Skeleton className="h-4 w-1/4" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
        <h3 className="text-2xl font-semibold mb-2">Nenhum produto encontrado</h3>
        <p className="text-muted-foreground">
          Tente ajustar seus filtros para encontrar mais produtos.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold">
          {products.length} produtos encontrados
        </h2>
        <div className="text-sm text-muted-foreground">
          Ordenado por relevância
        </div>
      </div>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="group overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer">
            <div className="relative">
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
              />
              
              {/* Badges */}
              <div className="absolute top-2 left-2 flex flex-col gap-1">
                {product.isNFT && (
                  <Badge variant="secondary" className="bg-purple-100 text-purple-800">
                    <Verified className="h-3 w-3 mr-1" />
                    NFT
                  </Badge>
                )}
                {product.discount && (
                  <Badge variant="destructive">
                    -{product.discount}%
                  </Badge>
                )}
              </div>
              
              {/* Action Buttons */}
              <div className="absolute top-2 right-2 flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button size="sm" variant="outline" className="w-8 h-8 p-0">
                  <Heart className="h-4 w-4" />
                </Button>
                <Button size="sm" variant="outline" className="w-8 h-8 p-0">
                  <Eye className="h-4 w-4" />
                </Button>
              </div>
            </div>
            
            <CardContent className="p-4">
              <div className="space-y-2">
                <h3 className="font-semibold text-lg line-clamp-2 group-hover:text-primary transition-colors">
                  {product.name}
                </h3>
                
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span className="truncate">por {product.seller}</span>
                  <Verified className="h-3 w-3 text-blue-500" />
                </div>
                
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium">{product.rating}</span>
                  <span className="text-sm text-muted-foreground">({product.reviews})</span>
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-primary">
                      {product.price} ETH
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-muted-foreground line-through">
                        {product.originalPrice} ETH
                      </span>
                    )}
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    Saldo: R$ {product.balance} / R$ {product.originalBalance}
                  </div>
                  
                  <div className="w-full bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary rounded-full h-2 transition-all"
                      style={{ width: `${(product.balance / product.originalBalance) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
            
            <CardFooter className="p-4 pt-0 space-y-2">
              <div className="grid grid-cols-2 gap-2 w-full">
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToCart(product);
                  }}
                  className="flex-1"
                >
                  <ShoppingCart className="h-4 w-4 mr-1" />
                  Carrinho
                </Button>
                <Button 
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    onBuyNow(product);
                  }}
                  className="flex-1"
                >
                  <Zap className="h-4 w-4 mr-1" />
                  Comprar
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default ProductGrid;
