
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from 'react-router-dom';
import { 
  Plus, 
  ShoppingBag, 
  CreditCard, 
  ExternalLink,
  Zap,
  TrendingUp,
  Gift
} from 'lucide-react';

const QuickActions = () => {
  const actions = [
    {
      title: "Criar Gift Card",
      description: "Criar novo gift card NFT",
      icon: Plus,
      link: "/vouchers",
      variant: "default" as const,
      external: false
    },
    {
      title: "Meus Cards",
      description: "Visualizar e gerenciar cards",
      icon: CreditCard,
      link: "/vouchers",
      variant: "outline" as const,
      external: false
    },
    {
      title: "Marketplace",
      description: "Explorar marketplace",
      icon: ShoppingBag,
      link: "/gift-marketplace",
      variant: "outline" as const,
      external: false
    },
    {
      title: "Etherscan",
      description: "Ver transações",
      icon: ExternalLink,
      link: "https://etherscan.io",
      variant: "outline" as const,
      external: true
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5" />
          Ações Rápidas
        </CardTitle>
        <CardDescription>
          Acesse rapidamente as principais funcionalidades da plataforma
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {actions.map((action, index) => (
          action.external ? (
            <Button
              key={index}
              className="w-full justify-start h-auto p-4"
              variant={action.variant}
              asChild
            >
              <a href={action.link} target="_blank" rel="noopener noreferrer">
                <div className="flex items-center gap-3">
                  <action.icon className="h-5 w-5" />
                  <div className="text-left">
                    <div className="font-medium">{action.title}</div>
                    <div className="text-xs text-muted-foreground">{action.description}</div>
                  </div>
                </div>
              </a>
            </Button>
          ) : (
            <Link key={index} to={action.link} className="block">
              <Button
                className="w-full justify-start h-auto p-4"
                variant={action.variant}
              >
                <div className="flex items-center gap-3">
                  <action.icon className="h-5 w-5" />
                  <div className="text-left">
                    <div className="font-medium">{action.title}</div>
                    <div className="text-xs text-muted-foreground">{action.description}</div>
                  </div>
                </div>
              </Button>
            </Link>
          )
        ))}
      </CardContent>
    </Card>
  );
};

export default QuickActions;
