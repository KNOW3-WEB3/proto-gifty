import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/components/ui/use-toast";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2 } from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';
import { rechargeZKVoucher, redeemZKVoucher, getZKVoucherBalance } from '@/services/zk/zkVoucherService';

const ZKVoucherManager: React.FC = () => {
  const [tokenId, setTokenId] = useState('');
  const [amount, setAmount] = useState('');
  const [balance, setBalance] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingBalance, setIsCheckingBalance] = useState(false);
  
  const { account } = useWeb3();
  const { toast } = useToast();
  
  const handleCheckBalance = async () => {
    if (!tokenId) {
      toast({
        title: "ID não especificado",
        description: "Informe o ID do voucher para verificar o saldo.",
        variant: "destructive",
      });
      return;
    }
    
    setIsCheckingBalance(true);
    
    try {
      const tokenIdValue = parseInt(tokenId, 10);
      const balanceValue = await getZKVoucherBalance(tokenIdValue);
      
      if (balanceValue !== null) {
        setBalance(balanceValue);
        toast({
          title: "Saldo obtido",
          description: `O voucher #${tokenId} possui saldo de ${balanceValue} créditos.`,
        });
      } else {
        toast({
          title: "Erro ao verificar saldo",
          description: "Não foi possível obter o saldo do voucher.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Erro ao verificar saldo:", error);
      toast({
        title: "Erro",
        description: "Ocorreu um erro ao verificar o saldo do voucher.",
        variant: "destructive",
      });
    } finally {
      setIsCheckingBalance(false);
    }
  };
  
  const handleRecharge = async () => {
    if (!account) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para recarregar o voucher.",
        variant: "destructive",
      });
      return;
    }
    
    if (!tokenId || !amount) {
      toast({
        title: "Campos incompletos",
        description: "Preencha o ID do voucher e o valor para recarga.",
        variant: "destructive",
      });
      return;
    }
    
    const tokenIdValue = parseInt(tokenId, 10);
    const amountValue = parseInt(amount, 10);
    
    if (isNaN(tokenIdValue) || isNaN(amountValue) || amountValue <= 0) {
      toast({
        title: "Valores inválidos",
        description: "O ID do voucher e o valor devem ser números positivos.",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      const success = await rechargeZKVoucher(tokenIdValue, amountValue);
      
      if (success) {
        toast({
          title: "Voucher recarregado",
          description: `O voucher #${tokenId} foi recarregado com ${amount} créditos.`,
        });
        setAmount('');
        // Atualiza o saldo após a recarga
        const newBalance = await getZKVoucherBalance(tokenIdValue);
        if (newBalance !== null) {
          setBalance(newBalance);
        }
      }
    } catch (error) {
      console.error("Erro ao recarregar voucher:", error);
      toast({
        title: "Erro na recarga",
        description: "Ocorreu um erro ao recarregar o voucher.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleRedeem = async () => {
    if (!account) {
      toast({
        title: "Carteira não conectada",
        description: "Conecte sua carteira para resgatar o voucher.",
        variant: "destructive",
      });
      return;
    }
    
    if (!tokenId || !amount) {
      toast({
        title: "Campos incompletos",
        description: "Preencha o ID do voucher e o valor para resgate.",
        variant: "destructive",
      });
      return;
    }
    
    const tokenIdValue = parseInt(tokenId, 10);
    const amountValue = parseInt(amount, 10);
    
    if (isNaN(tokenIdValue) || isNaN(amountValue) || amountValue <= 0) {
      toast({
        title: "Valores inválidos",
        description: "O ID do voucher e o valor devem ser números positivos.",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);
    
    try {
      const success = await redeemZKVoucher(tokenIdValue, amountValue);
      
      if (success) {
        toast({
          title: "Voucher resgatado",
          description: `O voucher #${tokenId} foi resgatado com ${amount} créditos. Você ganhou ${(amountValue * 0.02).toFixed(2)} em cashback!`,
        });
        setAmount('');
        // Atualiza o saldo após o resgate
        const newBalance = await getZKVoucherBalance(tokenIdValue);
        if (newBalance !== null) {
          setBalance(newBalance);
        }
      }
    } catch (error) {
      console.error("Erro ao resgatar voucher:", error);
      toast({
        title: "Erro no resgate",
        description: "Ocorreu um erro ao resgatar o voucher.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Gerenciar Voucher ZK</CardTitle>
        <CardDescription>
          Recarregue, resgate e verifique o saldo dos seus vouchers
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="tokenId">ID do Voucher</Label>
          <div className="flex space-x-2">
            <Input
              id="tokenId"
              placeholder="42"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
            />
            <Button onClick={handleCheckBalance} variant="outline" disabled={isCheckingBalance}>
              {isCheckingBalance ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                "Verificar"
              )}
            </Button>
          </div>
        </div>
        
        {balance !== null && (
          <div className="rounded-md bg-muted p-3">
            <p className="font-medium">Saldo atual: {balance} créditos</p>
          </div>
        )}
        
        <Tabs defaultValue="recharge">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="recharge">Recarregar</TabsTrigger>
            <TabsTrigger value="redeem">Resgatar</TabsTrigger>
          </TabsList>
          
          <TabsContent value="recharge">
            <div className="space-y-2 mt-4">
              <Label htmlFor="rechargeAmount">Valor para recarga</Label>
              <Input
                id="rechargeAmount"
                type="number"
                placeholder="100"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Recargue o voucher para evitar perda de valor ("breakage").
              </p>
            </div>
            
            <Button 
              onClick={handleRecharge} 
              className="w-full mt-4"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Recarregar Voucher"
              )}
            </Button>
          </TabsContent>
          
          <TabsContent value="redeem">
            <div className="space-y-2 mt-4">
              <Label htmlFor="redeemAmount">Valor para resgate</Label>
              <Input
                id="redeemAmount"
                type="number"
                placeholder="100"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                Resgate com privacidade garantida por ZK Proofs. Ganhe 2% de cashback!
              </p>
            </div>
            
            <Button 
              onClick={handleRedeem} 
              className="w-full mt-4"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Processando...
                </>
              ) : (
                "Resgatar com ZK Proof"
              )}
            </Button>
          </TabsContent>
        </Tabs>
      </CardContent>
      <CardFooter className="flex justify-between">
        <p className="text-xs text-muted-foreground">
          Todas as transações são registradas na blockchain para transparência e auditabilidade,
          enquanto os ZK Proofs garantem a privacidade dos detalhes.
        </p>
      </CardFooter>
    </Card>
  );
};

export default ZKVoucherManager;
