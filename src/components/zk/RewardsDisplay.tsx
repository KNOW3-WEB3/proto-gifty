import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, RefreshCw } from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';
import { getUserRewardsBalance } from '@/services/zk/zkVoucherService';
import { useToast } from "@/components/ui/use-toast";

const RewardsDisplay: React.FC = () => {
  const [rewards, setRewards] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const { account } = useWeb3();
  const { toast } = useToast();
  
  const fetchRewards = async () => {
    if (!account) return;
    
    setIsLoading(true);
    try {
      const rewardsBalance = await getUserRewardsBalance(account);
      setRewards(rewardsBalance);
    } catch (error) {
      console.error("Erro ao obter saldo de recompensas:", error);
      toast({
        title: "Erro",
        description: "Não foi possível obter seu saldo de recompensas.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  useEffect(() => {
    if (account) {
      fetchRewards();
    }
  }, [account]);
  
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center">
          <Trophy className="mr-2 h-5 w-5 text-yellow-500" />
          Recompensas
        </CardTitle>
        <CardDescription>
          Seu saldo de cashback e recompensas
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center">
          <div>
            <p className="text-3xl font-bold">
              {rewards !== null ? rewards : '---'}
            </p>
            <p className="text-sm text-muted-foreground">tokens $VCHR</p>
          </div>
          <Button variant="ghost" size="icon" onClick={fetchRewards} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
        
        <div className="mt-4 text-sm">
          <p className="text-muted-foreground">
            Use seus tokens no marketplace para resgatar produtos e serviços exclusivos!
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default RewardsDisplay;
