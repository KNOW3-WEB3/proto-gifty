
import { Card, CardContent } from '@/components/ui/card';
import { TrendingUp, ShoppingBag, Users, DollarSign } from 'lucide-react';

const stats = [
  {
    title: 'Volume Total',
    value: '2,847 ETH',
    change: '+12.5%',
    icon: DollarSign,
    description: 'Últimos 30 dias'
  },
  {
    title: 'Gift Cards Ativos',
    value: '1,234',
    change: '+8.2%',
    icon: ShoppingBag,
    description: 'No marketplace'
  },
  {
    title: 'Usuários Ativos',
    value: '856',
    change: '+15.3%',
    icon: Users,
    description: 'Este mês'
  },
  {
    title: 'Preço Médio',
    value: '0.08 ETH',
    change: '+3.1%',
    icon: TrendingUp,
    description: 'Últimos 7 dias'
  }
];

const GiftCardStats = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
      {stats.map((stat, index) => (
        <Card key={index} className="border-muted/40 hover:shadow-lg transition-all duration-300">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <stat.icon className="h-5 w-5 text-primary" />
              </div>
              <span className={`text-sm font-medium ${
                stat.change.startsWith('+') ? 'text-green-600' : 'text-red-600'
              }`}>
                {stat.change}
              </span>
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-1">{stat.value}</h3>
              <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default GiftCardStats;
