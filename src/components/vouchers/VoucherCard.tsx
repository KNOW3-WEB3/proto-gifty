
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CreditCard, Eye, MoreHorizontal } from 'lucide-react';

interface VoucherCardProps {
  tokenId: number;
  balance: number;
  originalValue: number;
  category: string;
  expiryDate: Date;
  isActive: boolean;
  cardImageUrl?: string;
}

const VoucherCard: React.FC<VoucherCardProps> = ({
  tokenId,
  balance,
  originalValue,
  category,
  expiryDate,
  isActive,
  cardImageUrl
}) => {
  const usagePercentage = ((originalValue - balance) / originalValue) * 100;
  
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'alimentacao': 'bg-orange-100 text-orange-800',
      'entretenimento': 'bg-purple-100 text-purple-800',
      'compras': 'bg-blue-100 text-blue-800',
      'servicos': 'bg-green-100 text-green-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <CardContent className="p-0">
        {/* Card Visual Representation */}
        <div className="relative h-48 bg-gradient-to-br from-blue-500 to-purple-600 overflow-hidden">
          {cardImageUrl ? (
            <img 
              src={cardImageUrl} 
              alt="Voucher design"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-purple-600">
              <div className="absolute top-4 left-4 text-white">
                <CreditCard className="h-8 w-8 mb-2" />
                <p className="text-sm font-medium">NFT Voucher</p>
              </div>
              <div className="absolute bottom-4 right-4 text-white text-right">
                <p className="text-xs opacity-80">#{tokenId}</p>
                <p className="text-lg font-bold">{formatCurrency(balance)}</p>
              </div>
              {/* Decorative pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="w-full h-full bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHZpZXdCb3g9IjAgMCA0MCA0MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIxIi8+PC9wYXR0ZXJuPjwvZGVmcz48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSJ1cmwoI2dyaWQpIi8+PC9zdmc+')]"></div>
              </div>
            </div>
          )}
          
          {/* Status badge */}
          <div className="absolute top-4 right-4">
            <Badge variant={isActive ? "default" : "destructive"} className="text-xs">
              {isActive ? 'Ativo' : 'Inativo'}
            </Badge>
          </div>
        </div>

        {/* Card Information */}
        <div className="p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-lg">Saldo Disponível</h3>
              <p className="text-3xl font-bold text-blue-600">{formatCurrency(balance)}</p>
            </div>
            <Button variant="ghost" size="icon">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>

          {/* Category and Details */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge className={getCategoryColor(category)}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </Badge>
              <span className="text-sm text-muted-foreground">
                Token #{tokenId}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Valor Original</p>
                <p className="font-medium">{formatCurrency(originalValue)}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Vencimento</p>
                <p className="font-medium">{expiryDate.toLocaleDateString('pt-BR')}</p>
              </div>
            </div>
          </div>

          {/* Usage Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Limite Utilizado</span>
              <span className="font-medium">{usagePercentage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${usagePercentage}%` }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-2">
            <Button variant="outline" className="flex-1" size="sm">
              <Eye className="mr-2 h-4 w-4" />
              Ver Detalhes
            </Button>
            <Button className="flex-1" size="sm" disabled={!isActive || balance <= 0}>
              Usar Voucher
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default VoucherCard;
