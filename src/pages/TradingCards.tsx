import React, { useState } from 'react';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from '@/hooks/use-toast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Plus, ShoppingCart, Star, Trophy, Zap, Heart, Sword, Shield, User, DollarSign } from 'lucide-react';
import { createTradingCard } from '@/services/tradingCardService';

const TradingCards = () => {
  const { account, isConnected } = useWeb3();
  const [isCreating, setIsCreating] = useState(false);
  const [cardForm, setCardForm] = useState({
    name: '',
    description: '',
    image: '',
    rarity: 'common',
    type: 'character',
    attack: 0,
    defense: 0,
    health: 100,
    mana: 0,
    abilities: [] as string[]
  });

  // Mock data para cards à venda no marketplace
  const marketplaceCards = [
    {
      id: 1,
      name: "Dragão de Fogo",
      description: "Um poderoso dragão que controla as chamas",
      image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400",
      rarity: "legendary",
      type: "creature",
      attack: 8,
      defense: 6,
      health: 120,
      mana: 7,
      abilities: ["Voo", "Breath de Fogo"],
      price: "0.5",
      seller: "0x1234...5678",
      forSale: true
    },
    {
      id: 2,
      name: "Guerreiro Élfico",
      description: "Ágil guerreiro das florestas ancestrais",
      image: "https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=400",
      rarity: "rare",
      type: "character",
      attack: 5,
      defense: 4,
      health: 80,
      mana: 4,
      abilities: ["Agilidade", "Tiro Certeiro"],
      price: "0.2",
      seller: "0x8765...4321",
      forSale: true
    },
    {
      id: 3,
      name: "Poção de Cura",
      description: "Restaura a vida do usuário",
      image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400",
      rarity: "common",
      type: "spell",
      attack: 0,
      defense: 0,
      health: 0,
      mana: 2,
      abilities: ["Cura +50 HP"],
      price: "0.05",
      seller: "0x9999...1111",
      forSale: true
    }
  ];

  // Mock data para minha coleção
  const myCards = [
    {
      id: 4,
      name: "Mago Sábio",
      description: "Mestre das artes arcanas",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400",
      rarity: "epic",
      type: "character",
      attack: 3,
      defense: 2,
      health: 60,
      mana: 8,
      abilities: ["Teleporte", "Bola de Fogo"],
      owner: account || "0x0000...0000",
      forSale: false
    }
  ];

  const rarityColors = {
    common: "bg-gray-500",
    uncommon: "bg-green-500",
    rare: "bg-blue-500",
    epic: "bg-purple-500",
    legendary: "bg-yellow-500"
  };

  const typeIcons = {
    character: User,
    creature: Star,
    spell: Zap,
    artifact: Trophy
  };

  const handleCreateCard = async () => {
    if (!isConnected) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para criar trading cards.",
        variant: "destructive"
      });
      return;
    }

    if (!cardForm.name || !cardForm.description) {
      toast({
        title: "Campos obrigatórios",
        description: "Preencha todos os campos obrigatórios.",
        variant: "destructive"
      });
      return;
    }

    setIsCreating(true);
    try {
      const tokenId = await createTradingCard({
        to: account!,
        name: cardForm.name,
        description: cardForm.description,
        image: cardForm.image,
        attack: cardForm.attack,
        defense: cardForm.defense,
        health: cardForm.health,
        mana: cardForm.mana,
        rarity: cardForm.rarity,
        cardType: cardForm.type,
        abilities: cardForm.abilities
      });
      
      toast({
        title: "Trading Card criado!",
        description: `${cardForm.name} foi criado com sucesso. Token ID: ${tokenId}`,
      });
      
      // Reset form
      setCardForm({
        name: '',
        description: '',
        image: '',
        rarity: 'common',
        type: 'character',
        attack: 0,
        defense: 0,
        health: 100,
        mana: 0,
        abilities: []
      });
    } catch (error) {
      console.error("Erro ao criar card:", error);
      toast({
        title: "Erro ao criar card",
        description: "Tente novamente mais tarde.",
        variant: "destructive"
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleBuyCard = async (cardId: number, price: string) => {
    if (!isConnected) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para comprar cards.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Comprando card...",
      description: `Processando compra por ${price} ETH`,
    });

    // Simular compra
    setTimeout(() => {
      toast({
        title: "Card comprado!",
        description: "O trading card foi adicionado à sua coleção.",
      });
    }, 2000);
  };

  const CardDisplay = ({ card, showPrice = false, showBuyButton = false }) => {
    const TypeIcon = typeIcons[card.type] || Star;
    
    return (
      <Card className="relative overflow-hidden hover:shadow-lg transition-shadow">
        <div className={`absolute top-2 right-2 px-2 py-1 rounded text-white text-xs font-bold ${rarityColors[card.rarity]}`}>
          {card.rarity.toUpperCase()}
        </div>
        
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <TypeIcon className="h-5 w-5" />
            <CardTitle className="text-lg">{card.name}</CardTitle>
          </div>
          <CardDescription className="text-sm">{card.description}</CardDescription>
        </CardHeader>
        
        <CardContent>
          {card.image && (
            <div className="w-full h-32 bg-muted rounded-lg mb-4 overflow-hidden">
              <img 
                src={card.image} 
                alt={card.name}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center gap-2">
              <Sword className="h-4 w-4 text-red-500" />
              <span className="text-sm font-medium">{card.attack}</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">{card.defense}</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">{card.health}</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">{card.mana}</span>
            </div>
          </div>
          
          {card.abilities?.length > 0 && (
            <div className="space-y-2 mb-4">
              <Label className="text-sm font-medium">Habilidades:</Label>
              <div className="flex flex-wrap gap-1">
                {card.abilities.map((ability, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {ability}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {showPrice && card.price && (
            <div className="flex items-center justify-between pt-4 border-t">
              <div className="flex items-center gap-2">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="font-bold text-lg">{card.price} ETH</span>
              </div>
              {showBuyButton && (
                <Button 
                  size="sm" 
                  onClick={() => handleBuyCard(card.id, card.price)}
                  disabled={!isConnected}
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Comprar
                </Button>
              )}
            </div>
          )}

          {card.seller && (
            <div className="mt-2">
              <p className="text-xs text-muted-foreground">
                Vendedor: {card.seller}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
          Trading Cards Marketplace
        </h1>
        <p className="text-xl text-muted-foreground">
          Crie, compre e venda trading cards únicos na blockchain
        </p>
      </div>

      <Tabs defaultValue="marketplace" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-8">
          <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
          <TabsTrigger value="collection">Minha Coleção</TabsTrigger>
          <TabsTrigger value="create">Criar Card</TabsTrigger>
        </TabsList>

        <TabsContent value="marketplace">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-4">Cards à Venda</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {marketplaceCards.map((card) => (
                <CardDisplay 
                  key={card.id} 
                  card={card} 
                  showPrice={true}
                  showBuyButton={true}
                />
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="collection">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold mb-4">Minha Coleção</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {myCards.map((card) => (
                <CardDisplay key={card.id} card={card} />
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="create">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Form */}
            <Card>
              <CardHeader>
                <CardTitle>Criar Novo Trading Card</CardTitle>
                <CardDescription>
                  Preencha os detalhes do seu trading card NFT
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome do Card</Label>
                  <Input
                    id="name"
                    value={cardForm.name}
                    onChange={(e) => setCardForm({...cardForm, name: e.target.value})}
                    placeholder="Ex: Dragão de Fogo"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={cardForm.description}
                    onChange={(e) => setCardForm({...cardForm, description: e.target.value})}
                    placeholder="Descreva seu card..."
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">URL da Imagem</Label>
                  <Input
                    id="image"
                    value={cardForm.image}
                    onChange={(e) => setCardForm({...cardForm, image: e.target.value})}
                    placeholder="https://..."
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Raridade</Label>
                    <Select value={cardForm.rarity} onValueChange={(value) => setCardForm({...cardForm, rarity: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="common">Comum</SelectItem>
                        <SelectItem value="uncommon">Incomum</SelectItem>
                        <SelectItem value="rare">Raro</SelectItem>
                        <SelectItem value="epic">Épico</SelectItem>
                        <SelectItem value="legendary">Lendário</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Tipo</Label>
                    <Select value={cardForm.type} onValueChange={(value) => setCardForm({...cardForm, type: value})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="character">Personagem</SelectItem>
                        <SelectItem value="creature">Criatura</SelectItem>
                        <SelectItem value="spell">Magia</SelectItem>
                        <SelectItem value="artifact">Artefato</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="attack">Ataque</Label>
                    <Input
                      id="attack"
                      type="number"
                      value={cardForm.attack}
                      onChange={(e) => setCardForm({...cardForm, attack: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="defense">Defesa</Label>
                    <Input
                      id="defense"
                      type="number"
                      value={cardForm.defense}
                      onChange={(e) => setCardForm({...cardForm, defense: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="health">Vida</Label>
                    <Input
                      id="health"
                      type="number"
                      value={cardForm.health}
                      onChange={(e) => setCardForm({...cardForm, health: parseInt(e.target.value) || 0})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="mana">Mana</Label>
                    <Input
                      id="mana"
                      type="number"
                      value={cardForm.mana}
                      onChange={(e) => setCardForm({...cardForm, mana: parseInt(e.target.value) || 0})}
                    />
                  </div>
                </div>

                <Button 
                  onClick={handleCreateCard} 
                  disabled={isCreating || !cardForm.name}
                  className="w-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {isCreating ? "Criando..." : "Criar Trading Card"}
                </Button>
              </CardContent>
            </Card>

            {/* Preview */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Preview do Card</h3>
              <CardDisplay card={cardForm} />
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default TradingCards;