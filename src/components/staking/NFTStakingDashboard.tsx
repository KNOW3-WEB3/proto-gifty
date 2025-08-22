
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Loader2, Coins, TrendingUp, Lock, Unlock, Plus } from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';
import { 
  getStakedNFTs, 
  getStakingStats, 
  stakeNFT, 
  unstakeNFT, 
  claimStakingRewards,
  getAvailableNFTs 
} from '@/services/stakingService';
import type { StakeInfo, StakingStats } from '@/types/staking';
import { toast } from 'sonner';

const NFTStakingDashboard = () => {
  const { account, isConnected } = useWeb3();
  const [stakedNFTs, setStakedNFTs] = useState<StakeInfo[]>([]);
  const [availableNFTs, setAvailableNFTs] = useState<any[]>([]);
  const [stakingStats, setStakingStats] = useState<StakingStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<{ [key: number]: boolean }>({});

  useEffect(() => {
    if (isConnected && account) {
      loadStakingData();
    }
  }, [isConnected, account]);

  const loadStakingData = async () => {
    if (!account) return;
    
    setLoading(true);
    try {
      const [nfts, stats, available] = await Promise.all([
        getStakedNFTs(account),
        getStakingStats(account),
        getAvailableNFTs(account)
      ]);
      
      setStakedNFTs(nfts);
      setStakingStats(stats);
      setAvailableNFTs(available);
    } catch (error) {
      console.error('Erro ao carregar dados de staking:', error);
      toast.error('Erro ao carregar dados de staking');
    } finally {
      setLoading(false);
    }
  };

  const handleStake = async (tokenId: number) => {
    setActionLoading(prev => ({ ...prev, [tokenId]: true }));
    try {
      await stakeNFT(tokenId);
      toast.success(`NFT #${tokenId} foi staked com sucesso!`);
      await loadStakingData();
    } catch (error) {
      console.error('Erro ao fazer stake:', error);
      toast.error('Erro ao fazer stake do NFT');
    } finally {
      setActionLoading(prev => ({ ...prev, [tokenId]: false }));
    }
  };

  const handleUnstake = async (tokenId: number) => {
    setActionLoading(prev => ({ ...prev, [tokenId]: true }));
    try {
      await unstakeNFT(tokenId);
      toast.success(`NFT #${tokenId} foi unstaked com sucesso!`);
      await loadStakingData();
    } catch (error) {
      console.error('Erro ao fazer unstake:', error);
      toast.error('Erro ao fazer unstake do NFT');
    } finally {
      setActionLoading(prev => ({ ...prev, [tokenId]: false }));
    }
  };

  const handleClaimRewards = async (tokenId: number) => {
    setActionLoading(prev => ({ ...prev, [tokenId]: true }));
    try {
      await claimStakingRewards(tokenId);
      toast.success(`Recompensas do NFT #${tokenId} reivindicadas!`);
      await loadStakingData();
    } catch (error) {
      console.error('Erro ao reivindicar recompensas:', error);
      toast.error('Erro ao reivindicar recompensas');
    } finally {
      setActionLoading(prev => ({ ...prev, [tokenId]: false }));
    }
  };

  const formatTimeStaked = (timestamp: number) => {
    const now = Math.floor(Date.now() / 1000);
    const timeDiff = now - timestamp;
    const days = Math.floor(timeDiff / (24 * 60 * 60));
    const hours = Math.floor((timeDiff % (24 * 60 * 60)) / (60 * 60));
    
    if (days > 0) {
      return `${days}d ${hours}h`;
    }
    return `${hours}h`;
  };

  if (!isConnected) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Alert>
          <AlertDescription>
            Conecte sua carteira para acessar o sistema de staking de NFTs.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">NFT Staking</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Faça stake dos seus NFTs e ganhe recompensas passivas em ETH. 
          Quanto mais tempo staked, maiores as recompensas!
        </p>
        <Alert className="max-w-2xl mx-auto">
          <AlertDescription>
            🚀 <strong>Modo Demonstração:</strong> Esta é uma simulação do sistema de staking. 
            Suas ações não afetarão NFTs reais até que os contratos sejam implantados.
          </AlertDescription>
        </Alert>
      </div>

      {/* Estatísticas */}
      {stakingStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Total Staked Global</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stakingStats.totalStaked}</div>
              <p className="text-xs text-muted-foreground">NFTs em staking</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Seus NFTs Staked</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stakingStats.userStakedCount}</div>
              <p className="text-xs text-muted-foreground">NFTs seus em staking</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Recompensas Totais</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stakingStats.totalRewards.toFixed(4)} ETH</div>
              <p className="text-xs text-muted-foreground">Disponível para claim</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Taxa de Recompensa</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{(stakingStats.rewardRate * 86400).toFixed(4)} ETH</div>
              <p className="text-xs text-muted-foreground">Por NFT por dia</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* NFTs Disponíveis para Stake */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            NFTs Disponíveis para Stake
          </CardTitle>
          <CardDescription>
            Seus NFTs que podem ser colocados em staking
          </CardDescription>
        </CardHeader>
        <CardContent>
          {availableNFTs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Nenhum NFT disponível para stake.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableNFTs.map((nft) => (
                <Card key={nft.tokenId} className="border">
                  <CardContent className="p-4">
                    <div className="space-y-4">
                      <div className="aspect-square bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                        <span className="text-lg font-bold text-gray-600">#{nft.tokenId}</span>
                      </div>
                      <div>
                        <h3 className="font-semibold">{nft.name}</h3>
                        <p className="text-sm text-muted-foreground">Token ID: {nft.tokenId}</p>
                      </div>
                      <Button
                        onClick={() => handleStake(nft.tokenId)}
                        disabled={actionLoading[nft.tokenId]}
                        className="w-full"
                      >
                        {actionLoading[nft.tokenId] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Lock className="h-4 w-4" />
                        )}
                        Stake NFT
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Lista de NFTs Staked */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-5 w-5" />
            Seus NFTs em Staking
          </CardTitle>
          <CardDescription>
            Gerencie seus NFTs staked e reivindique recompensas
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin" />
              <span className="ml-2">Carregando...</span>
            </div>
          ) : stakedNFTs.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Você não tem NFTs em staking.</p>
              <p className="text-sm text-muted-foreground mt-2">
                Faça stake de um NFT para começar a ganhar recompensas!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {stakedNFTs.map((stake) => (
                <Card key={stake.tokenId} className="border-2">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">NFT #{stake.tokenId}</CardTitle>
                      <Badge variant="secondary">
                        <TrendingUp className="h-3 w-3 mr-1" />
                        Staking
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="aspect-square bg-gradient-to-br from-green-100 to-blue-100 rounded-lg flex items-center justify-center">
                      <span className="text-lg font-bold text-gray-600">#{stake.tokenId}</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Tempo em Staking:</span>
                        <span className="font-medium">{formatTimeStaked(stake.timestamp)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Recompensas:</span>
                        <span className="font-medium text-green-600">
                          {stake.reward.toFixed(6)} ETH
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleClaimRewards(stake.tokenId)}
                        disabled={actionLoading[stake.tokenId] || stake.reward === 0}
                        className="flex-1"
                      >
                        {actionLoading[stake.tokenId] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Coins className="h-4 w-4" />
                        )}
                        Claim
                      </Button>
                      
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleUnstake(stake.tokenId)}
                        disabled={actionLoading[stake.tokenId]}
                        className="flex-1"
                      >
                        {actionLoading[stake.tokenId] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Unlock className="h-4 w-4" />
                        )}
                        Unstake
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Como funciona */}
      <Card>
        <CardHeader>
          <CardTitle>Como Funciona o Staking</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Lock className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">1. Stake seu NFT</h3>
              <p className="text-sm text-muted-foreground">
                Transfira seu NFT para o contrato de staking
              </p>
            </div>
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <TrendingUp className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">2. Ganhe Recompensas</h3>
              <p className="text-sm text-muted-foreground">
                Acumule ETH automaticamente enquanto seu NFT está staked
              </p>
            </div>
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Coins className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">3. Reivindique ou Unstake</h3>
              <p className="text-sm text-muted-foreground">
                Reivindique recompensas ou faça unstake a qualquer momento
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NFTStakingDashboard;
