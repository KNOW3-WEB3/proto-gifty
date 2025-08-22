
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  UtensilsCrossed, 
  Gamepad2, 
  ShoppingBag, 
  Wrench,
  Tag,
  Filter,
  Star
} from 'lucide-react';

interface CategoryFilterProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  priceRange: { min: number; max: number };
  onPriceRangeChange: (range: { min: number; max: number }) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
}

const CategoryFilter = ({ 
  selectedCategory, 
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange
}: CategoryFilterProps) => {
  const categories = [
    { id: 'todos', name: 'Todos', icon: Tag, count: 247 },
    { id: 'alimentacao', name: 'Alimentação', icon: UtensilsCrossed, count: 89 },
    { id: 'entretenimento', name: 'Entretenimento', icon: Gamepad2, count: 56 },
    { id: 'compras', name: 'Compras', icon: ShoppingBag, count: 73 },
    { id: 'servicos', name: 'Serviços', icon: Wrench, count: 29 },
  ];

  const handlePriceChange = (values: number[]) => {
    onPriceRangeChange({ min: values[0], max: values[1] });
  };

  return (
    <div className="space-y-6">
      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Filter className="h-5 w-5" />
            Categorias
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? "default" : "ghost"}
              className="w-full justify-between h-auto p-3"
              onClick={() => onCategoryChange(category.id)}
            >
              <div className="flex items-center gap-2">
                <category.icon className="h-4 w-4" />
                <span>{category.name}</span>
              </div>
              <Badge variant="secondary" className="text-xs">
                {category.count}
              </Badge>
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Price Range */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Faixa de Preço (ETH)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="px-2">
            <Slider
              value={[priceRange.min, priceRange.max]}
              onValueChange={handlePriceChange}
              max={1}
              min={0}
              step={0.01}
              className="w-full"
            />
          </div>
          <div className="flex items-center justify-between text-sm">
            <span>{priceRange.min.toFixed(2)} ETH</span>
            <span>{priceRange.max.toFixed(2)} ETH</span>
          </div>
        </CardContent>
      </Card>

      {/* Sort Options */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ordenar por</CardTitle>
        </CardHeader>
        <CardContent>
          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger>
              <SelectValue placeholder="Selecionar ordenação" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">Mais recentes</SelectItem>
              <SelectItem value="price_low">Menor preço</SelectItem>
              <SelectItem value="price_high">Maior preço</SelectItem>
              <SelectItem value="rating">Melhor avaliação</SelectItem>
              <SelectItem value="discount">Maior desconto</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Rating Filter */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Avaliação</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {[5, 4, 3, 2, 1].map((rating) => (
            <Button
              key={rating}
              variant="ghost"
              className="w-full justify-start h-auto p-2"
            >
              <div className="flex items-center gap-2">
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3 w-3 ${
                        i < rating ? 'fill-yellow-400 text-yellow-400' : 'text-muted-foreground'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm">& acima</span>
              </div>
            </Button>
          ))}
        </CardContent>
      </Card>

      {/* Featured Badges */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Características</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <Button variant="ghost" className="w-full justify-start">
            <Badge variant="outline" className="mr-2">NFT Verificado</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            <Badge variant="outline" className="mr-2">Frete Grátis</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            <Badge variant="outline" className="mr-2">Desconto</Badge>
          </Button>
          <Button variant="ghost" className="w-full justify-start">
            <Badge variant="outline" className="mr-2">Novo</Badge>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default CategoryFilter;
