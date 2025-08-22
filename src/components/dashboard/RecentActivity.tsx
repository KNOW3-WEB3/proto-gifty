
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Activity, 
  Plus, 
  ShoppingBag, 
  TrendingUp, 
  Gift,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'created' | 'spent' | 'listed' | 'received' | 'sold' | 'bought';
  description: string;
  value: string;
  time: string;
  txHash?: string;
}

const RecentActivity = () => {
  // Mock data - em produção viria da blockchain
  const activities: ActivityItem[] = [
    {
      id: '1',
      type: 'created',
      description: 'Gift Card NFT criado',
      value: 'R$ 500,00',
      time: '2h atrás',
      txHash: '0x123...abc'
    },
    {
      id: '2',
      type: 'spent',
      description: 'Compra no Supermercado Extra',
      value: 'R$ 87,50',
      time: '5h atrás'
    },
    {
      id: '3',
      type: 'listed',
      description: 'Card listado no marketplace',
      value: 'R$ 200,00',
      time: '1d atrás'
    },
    {
      id: '4',
      type: 'received',
      description: 'Gift Card recebido',
      value: 'R$ 150,00',
      time: '2d atrás',
      txHash: '0x456...def'
    },
    {
      id: '5',
      type: 'sold',
      description: 'Card vendido no marketplace',
      value: 'R$ 300,00',
      time: '3d atrás'
    }
  ];

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'created': return <Plus className="h-4 w-4 text-green-600" />;
      case 'spent': return <ShoppingBag className="h-4 w-4 text-red-600" />;
      case 'listed': return <TrendingUp className="h-4 w-4 text-blue-600" />;
      case 'received': return <ArrowDownLeft className="h-4 w-4 text-purple-600" />;
      case 'sold': return <ArrowUpRight className="h-4 w-4 text-orange-600" />;
      case 'bought': return <Gift className="h-4 w-4 text-indigo-600" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getActivityBadge = (type: string) => {
    switch (type) {
      case 'created': return <Badge variant="secondary" className="text-xs">Criado</Badge>;
      case 'spent': return <Badge variant="destructive" className="text-xs">Gasto</Badge>;
      case 'listed': return <Badge variant="default" className="text-xs">Listado</Badge>;
      case 'received': return <Badge variant="secondary" className="text-xs">Recebido</Badge>;
      case 'sold': return <Badge variant="default" className="text-xs">Vendido</Badge>;
      case 'bought': return <Badge variant="secondary" className="text-xs">Comprado</Badge>;
      default: return <Badge variant="outline" className="text-xs">Ação</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Atividade Recente
        </CardTitle>
        <CardDescription>
          Suas últimas transações e atividades na plataforma
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/50 hover:bg-muted/70 transition-colors">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-background">
                {getActivityIcon(activity.type)}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-sm">{activity.description}</p>
                  {getActivityBadge(activity.type)}
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-xs text-muted-foreground">{activity.time}</p>
                  {activity.txHash && (
                    <>
                      <span className="text-xs text-muted-foreground">•</span>
                      <a 
                        href={`https://etherscan.io/tx/${activity.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                      >
                        Ver TX <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
            <span className="font-semibold text-sm">{activity.value}</span>
          </div>
        ))}
        
        {activities.length === 0 && (
          <div className="text-center py-8">
            <Activity className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Nenhuma atividade recente</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
