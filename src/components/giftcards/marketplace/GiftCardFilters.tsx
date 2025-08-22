
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Filter, X } from 'lucide-react';

interface GiftCardFiltersProps {
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
  priceRange: { min: number; max: number };
  onPriceRangeChange: (range: { min: number; max: number }) => void;
  sortBy: string;
  onSortChange: (sortBy: string) => void;
}

const categories = [
  { id: 'todos', name: 'Todas Categorias', count: 156 },
  { id: 'alimentacao', name: 'Alimentação', count: 45 },
  { id: 'entretenimento', name: 'Entretenimento', count: 32 },
  { id: 'compras', name: 'Compras', count: 67 },
  { id: 'servicos', name: 'Serviços', count: 12 }
];

const sortOptions = [
  { value: 'recent', label: 'Mais Recentes' },
  { value: 'price_low', label: 'Menor Preço' },
  { value: 'price_high', label: 'Maior Preço' },
  { value: 'value_high', label: 'Maior Valor' }
];

const GiftCardFilters = ({
  selectedCategory,
  onCategoryChange,
  priceRange,
  onPriceRangeChange,
  sortBy,
  onSortChange
}: GiftCardFiltersProps) => {
  
  const resetFilters = () => {
    onCategoryChange('todos');
    onPriceRangeChange({ min: 0, max: 1000 });
    onSortChange('recent');
  };

  const hasActiveFilters = selectedCategory !== 'todos' || priceRange.min !== 0 || priceRange.max !== 1000;

  return (
    <div className="space-y-6">
      {/* Filter Header */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2 text-lg">
              <Filter className="h-5 w-5" />
              Filtros
            </CardTitle>
            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={resetFilters}>
                <X className="h-4 w-4 mr-1" />
                Limpar
              </Button>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Sort */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Ordenar por</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <Select value={sortBy} onValueChange={onSortChange}>
            <SelectTrigger>
              <SelectValue placeholder="Selecione a ordenação" />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Categories */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Categorias</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            {categories.map((category) => (
              <div
                key={category.id}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-primary/10 border border-primary/20'
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => onCategoryChange(category.id)}
              >
                <span className={`font-medium ${
                  selectedCategory === category.id ? 'text-primary' : 'text-foreground'
                }`}>
                  {category.name}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {category.count}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Price Range */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Faixa de Preço (ETH)</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-4">
            <div className="px-2">
              <Slider
                min={0}
                max={1}
                step={0.01}
                value={[priceRange.min, priceRange.max]}
                onValueChange={([min, max]) => onPriceRangeChange({ min, max })}
                className="w-full"
              />
            </div>
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{priceRange.min.toFixed(2)} ETH</span>
              <span>{priceRange.max.toFixed(2)} ETH</span>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>≈ ${(priceRange.min * 2000).toFixed(0)}</span>
              <span>≈ ${(priceRange.max * 2000).toFixed(0)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Status Filters */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Status</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer">
              <span>À venda</span>
              <Badge variant="secondary">156</Badge>
            </div>
            <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer opacity-50">
              <span>Leilão</span>
              <Badge variant="secondary">0</Badge>
            </div>
            <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer opacity-50">
              <span>Oferta</span>
              <Badge variant="secondary">0</Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Value Range */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Valor do Saldo</CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer">
              <span>Baixo (&lt; R$ 100)</span>
              <Badge variant="secondary">23</Badge>
            </div>
            <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer">
              <span>Médio (R$ 100 - R$ 500)</span>
              <Badge variant="secondary">89</Badge>
            </div>
            <div className="flex items-center justify-between p-2 rounded hover:bg-muted/50 cursor-pointer">
              <span>Alto (&gt; R$ 500)</span>
              <Badge variant="secondary">44</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default GiftCardFilters;
