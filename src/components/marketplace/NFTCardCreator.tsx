
import React, { useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { NFTCardFactory, CardTemplate } from '@/services/NFTCardFactory';
import { toast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CircleDollarSign, CreditCard, Shield } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface CardTemplateOptionProps {
  template: CardTemplate;
  title: string;
  description: string;
  icon: React.ReactNode;
  selected: boolean;
  onClick: () => void;
}

const CardTemplateOption: React.FC<CardTemplateOptionProps> = ({
  template,
  title,
  description,
  icon,
  selected,
  onClick
}) => (
  <Card 
    className={`cursor-pointer transition-all ${selected ? 'ring-2 ring-primary shadow-lg' : 'hover:shadow-md'}`}
    onClick={onClick}
  >
    <CardHeader className="pb-2">
      <CardTitle className="text-xl flex items-center gap-2">
        {icon}
        {title}
      </CardTitle>
      <CardDescription>{description}</CardDescription>
    </CardHeader>
    <CardContent>
      <div className="space-y-2">
        {template === CardTemplate.STANDARD && (
          <>
            <p className="text-sm"><span className="font-medium">Saldo Inicial:</span> 1.000 ETH</p>
            <p className="text-sm"><span className="font-medium">Limite:</span> 3.000 ETH</p>
          </>
        )}
        {template === CardTemplate.PREMIUM && (
          <>
            <p className="text-sm"><span className="font-medium">Saldo Inicial:</span> 5.000 ETH</p>
            <p className="text-sm"><span className="font-medium">Limite:</span> 10.000 ETH</p>
          </>
        )}
        {template === CardTemplate.PLATINUM && (
          <>
            <p className="text-sm"><span className="font-medium">Saldo Inicial:</span> 25.000 ETH</p>
            <p className="text-sm"><span className="font-medium">Limite:</span> 50.000 ETH</p>
          </>
        )}
      </div>
    </CardContent>
  </Card>
);

const NFTCardCreator: React.FC<{ onSuccess?: () => void }> = ({ onSuccess }) => {
  const { account, isConnected } = useWeb3();
  const [isCreating, setIsCreating] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<CardTemplate>(CardTemplate.STANDARD);
  const [recipient, setRecipient] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [cardLimit, setCardLimit] = useState('');

  const handleCreateCard = async () => {
    if (!isConnected || !account) {
      toast({
        title: "Carteira não conectada",
        description: "Por favor, conecte sua carteira para criar um cartão NFT.",
        variant: "destructive",
      });
      return;
    }

    if (!recipient.trim()) {
      setRecipient(account); // Usar o endereço do usuário conectado se nenhum destinatário for especificado
    }

    const finalRecipient = recipient.trim() || account;

    try {
      setIsCreating(true);
      
      const params = {
        to: finalRecipient,
        ...(initialBalance ? { initialBalance: Number(initialBalance) } : {}),
        ...(cardLimit ? { cardLimit: Number(cardLimit) } : {})
      };

      let tokenId;
      
      // Usar o método específico do template
      switch (selectedTemplate) {
        case CardTemplate.STANDARD:
          tokenId = await NFTCardFactory.createStandardCard(params);
          break;
        case CardTemplate.PREMIUM:
          tokenId = await NFTCardFactory.createPremiumCard(params);
          break;
        case CardTemplate.PLATINUM:
          tokenId = await NFTCardFactory.createPlatinumCard(params);
          break;
      }

      toast({
        title: "Cartão criado com sucesso!",
        description: `Cartão #${tokenId} foi criado para ${finalRecipient.substring(0, 6)}...${finalRecipient.substring(38)}`,
      });

      // Limpar o formulário
      setRecipient('');
      setInitialBalance('');
      setCardLimit('');
      
      // Notificar o componente pai sobre o sucesso
      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Erro ao criar cartão:", error);
      toast({
        title: "Erro ao criar cartão",
        description: "Ocorreu um erro ao tentar criar o cartão NFT. Verifique o console para mais detalhes.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
    }
  };

  if (!isConnected) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Criar Novo Cartão NFT</CardTitle>
          <CardDescription>Conecte sua carteira para criar cartões NFT</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center py-8">
          <Button disabled>Carteira não conectada</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Criar Novo Cartão NFT</CardTitle>
        <CardDescription>Escolha um modelo e personalize seu cartão NFT</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="template" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="template">Modelo de Cartão</TabsTrigger>
            <TabsTrigger value="custom">Personalizar</TabsTrigger>
          </TabsList>
          
          <TabsContent value="template" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <CardTemplateOption
                template={CardTemplate.STANDARD}
                title="Standard"
                description="Cartão básico para pagamentos diários"
                icon={<CreditCard className="h-5 w-5" />}
                selected={selectedTemplate === CardTemplate.STANDARD}
                onClick={() => setSelectedTemplate(CardTemplate.STANDARD)}
              />
              
              <CardTemplateOption
                template={CardTemplate.PREMIUM}
                title="Premium"
                description="Cartão intermediário com limites maiores"
                icon={<CircleDollarSign className="h-5 w-5" />}
                selected={selectedTemplate === CardTemplate.PREMIUM}
                onClick={() => setSelectedTemplate(CardTemplate.PREMIUM)}
              />
              
              <CardTemplateOption
                template={CardTemplate.PLATINUM}
                title="Platinum"
                description="Cartão premium com máximos benefícios"
                icon={<Shield className="h-5 w-5" />}
                selected={selectedTemplate === CardTemplate.PLATINUM}
                onClick={() => setSelectedTemplate(CardTemplate.PLATINUM)}
              />
            </div>
            
            <div className="space-y-4 pt-4">
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="recipient">Destinatário (opcional)</Label>
                <Input
                  id="recipient"
                  placeholder={`Endereço da carteira (padrão: ${account?.substring(0, 6)}...${account?.substring(38)})`}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              </div>
            </div>
          </TabsContent>
          
          <TabsContent value="custom" className="space-y-4">
            <div className="space-y-4">
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="recipient-custom">Destinatário (opcional)</Label>
                <Input
                  id="recipient-custom"
                  placeholder={`Endereço da carteira (padrão: ${account?.substring(0, 6)}...${account?.substring(38)})`}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                />
              </div>
              
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="initial-balance">Saldo Inicial (opcional)</Label>
                <Input
                  id="initial-balance"
                  type="number"
                  placeholder="Saldo inicial do cartão"
                  value={initialBalance}
                  onChange={(e) => setInitialBalance(e.target.value)}
                />
              </div>
              
              <div className="grid w-full items-center gap-1.5">
                <Label htmlFor="card-limit">Limite do Cartão (opcional)</Label>
                <Input
                  id="card-limit"
                  type="number"
                  placeholder="Limite de gastos do cartão"
                  value={cardLimit}
                  onChange={(e) => setCardLimit(e.target.value)}
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter>
        <Button 
          className="w-full" 
          onClick={handleCreateCard} 
          disabled={isCreating}
        >
          {isCreating ? "Criando..." : "Criar Cartão NFT"}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default NFTCardCreator;
