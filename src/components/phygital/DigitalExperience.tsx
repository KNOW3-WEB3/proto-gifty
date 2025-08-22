
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Smartphone, 
  Trophy, 
  Unlock, 
  Star, 
  Gift,
  Users,
  Calendar,
  Zap
} from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';

interface DigitalReward {
  id: string;
  title: string;
  description: string;
  type: 'discount' | 'access' | 'content' | 'event';
  value: string;
  isUnlocked: boolean;
  requiredNFT?: string;
}

interface UserExperience {
  level: number;
  points: number;
  nextLevelPoints: number;
  unlockedRewards: string[];
  ownedNFTs: string[];
}

const DigitalExperience: React.FC = () => {
  const [userExperience, setUserExperience] = useState<UserExperience>({
    level: 1,
    points: 150,
    nextLevelPoints: 300,
    unlockedRewards: ['reward1', 'reward3'],
    ownedNFTs: ['nft1', 'nft2']
  });

  const [digitalRewards] = useState<DigitalReward[]>([
    {
      id: 'reward1',
      title: '20% de Desconto',
      description: 'Desconto especial na próxima compra',
      type: 'discount',
      value: '20%',
      isUnlocked: true,
      requiredNFT: 'nft1'
    },
    {
      id: 'reward2',
      title: 'Acesso VIP',
      description: 'Acesso antecipado a novos produtos',
      type: 'access',
      value: 'VIP',
      isUnlocked: false,
      requiredNFT: 'nft3'
    },
    {
      id: 'reward3',
      title: 'Conteúdo Exclusivo',
      description: 'Behind the scenes e conteúdo especial',
      type: 'content',
      value: 'Premium',
      isUnlocked: true,
      requiredNFT: 'nft2'
    },
    {
      id: 'reward4',
      title: 'Evento Especial',
      description: 'Convite para evento exclusivo da marca',
      type: 'event',
      value: 'Evento',
      isUnlocked: false,
      requiredNFT: 'nft4'
    }
  ]);

  const { account, isConnected } = useWeb3();

  const getRewardIcon = (type: string) => {
    switch (type) {
      case 'discount':
        return <Gift className="h-5 w-5" />;
      case 'access':
        return <Unlock className="h-5 w-5" />;
      case 'content':
        return <Star className="h-5 w-5" />;
      case 'event':
        return <Calendar className="h-5 w-5" />;
      default:
        return <Trophy className="h-5 w-5" />;
    }
  };

  const getRewardColor = (type: string) => {
    switch (type) {
      case 'discount':
        return 'bg-green-100 text-green-800';
      case 'access':
        return 'bg-purple-100 text-purple-800';
      case 'content':
        return 'bg-blue-100 text-blue-800';
      case 'event':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const progressPercentage = (userExperience.points / userExperience.nextLevelPoints) * 100;

  const claimReward = (rewardId: string) => {
    // In a real implementation, this would interact with smart contracts
    console.log('Claiming reward:', rewardId);
  };

  if (!isConnected) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <Smartphone className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-xl font-semibold mb-2">Conecte sua Carteira</h3>
          <p className="text-muted-foreground mb-4">
            Conecte sua carteira para acessar experiências digitais exclusivas
          </p>
          <Button>Conectar Carteira</Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* User Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5" />
            Seu Progresso
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-primary">{userExperience.level}</div>
              <div className="text-sm text-muted-foreground">Nível</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-primary">{userExperience.points}</div>
              <div className="text-sm text-muted-foreground">Pontos</div>
            </div>
            <div className="text-center p-4 bg-muted rounded-lg">
              <div className="text-2xl font-bold text-primary">{userExperience.ownedNFTs.length}</div>
              <div className="text-sm text-muted-foreground">NFTs</div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progresso para o próximo nível</span>
              <span>{userExperience.points}/{userExperience.nextLevelPoints}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-primary h-3 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(progressPercentage, 100)}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Digital Experiences Tabs */}
      <Tabs defaultValue="rewards" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="rewards">Recompensas</TabsTrigger>
          <TabsTrigger value="community">Comunidade</TabsTrigger>
          <TabsTrigger value="activities">Atividades</TabsTrigger>
        </TabsList>

        {/* Rewards Tab */}
        <TabsContent value="rewards" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {digitalRewards.map((reward) => (
              <Card key={reward.id} className={`${reward.isUnlocked ? '' : 'opacity-60'}`}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      {getRewardIcon(reward.type)}
                      {reward.title}
                    </CardTitle>
                    <Badge className={getRewardColor(reward.type)}>
                      {reward.value}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-muted-foreground">{reward.description}</p>
                  
                  {reward.isUnlocked ? (
                    <Button onClick={() => claimReward(reward.id)} className="w-full">
                      <Zap className="mr-2 h-4 w-4" />
                      Resgatar
                    </Button>
                  ) : (
                    <div className="text-center p-3 bg-muted rounded">
                      <Unlock className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-xs text-muted-foreground">
                        Requer NFT: {reward.requiredNFT}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Community Tab */}
        <TabsContent value="community" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Comunidade Exclusiva
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-2">Discord VIP</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Acesso ao servidor Discord exclusivo para detentores de NFT
                  </p>
                  <Button variant="outline" className="w-full">
                    Entrar no Discord
                  </Button>
                </div>
                
                <div className="p-4 bg-muted rounded-lg">
                  <h3 className="font-semibold mb-2">Fórum Privado</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    Participe de discussões exclusivas com outros membros
                  </p>
                  <Button variant="outline" className="w-full">
                    Acessar Fórum
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Activities Tab */}
        <TabsContent value="activities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Atividades Diárias
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 gap-3">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <h4 className="font-medium">Check-in Diário</h4>
                    <p className="text-xs text-muted-foreground">Ganhe 10 pontos</p>
                  </div>
                  <Button size="sm">Completar</Button>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <h4 className="font-medium">Compartilhar nas Redes</h4>
                    <p className="text-xs text-muted-foreground">Ganhe 25 pontos</p>
                  </div>
                  <Button size="sm">Completar</Button>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <h4 className="font-medium">Convidar Amigo</h4>
                    <p className="text-xs text-muted-foreground">Ganhe 100 pontos</p>
                  </div>
                  <Button size="sm">Completar</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DigitalExperience;
