
import React from 'react';
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  Users, 
  ShoppingBag, 
  DollarSign,
  Zap,
  Activity
} from 'lucide-react';

const MarketplaceStats = () => {
  const stats = [
    {
      title: "Volume Total",
      value: "1,247 ETH",
      change: "+12.5%",
      positive: true,
      icon: DollarSign,
      description: "Últimos 30 dias"
    },
    {
      title: "NFTs Ativos",
      value: "3,429",
      change: "+8.2%",
      positive: true,
      icon: ShoppingBag,
      description: "Cards disponíveis"
    },
    {
      title: "Usuários Ativos",
      value: "12,834",
      change: "+15.1%",
      positive: true,
      icon: Users,
      description: "Este mês"
    },
    {
      title: "Transações",
      value: "8,542",
      change: "+23.4%",
      positive: true,
      icon: Activity,
      description: "Última semana"
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      {stats.map((stat, index) => (
        <Card key={index} className="hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
                <div className="flex items-center gap-2">
                  <Badge 
                    variant={stat.positive ? "default" : "destructive"}
                    className="text-xs"
                  >
                    <TrendingUp className="h-3 w-3 mr-1" />
                    {stat.change}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {stat.description}
                  </span>
                </div>
              </div>
              <div className="p-3 bg-primary/10 rounded-full">
                <stat.icon className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default MarketplaceStats;
