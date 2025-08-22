
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { spendGiftCardBalance, getGiftCardBalance, getAdvancedGiftCardDetails } from '@/services/polygon/giftCardService';
import { useWeb3 } from '@/contexts/Web3Context';
import { Loader2, Gift, Info } from 'lucide-react';

type SpendFormValues = {
  tokenId: string;
  amount: string;
};

type BalanceFormValues = {
  tokenId: string;
};

type DetailsFormValues = {
  tokenId: string;
};

const GiftCardManager = () => {
  const { isConnected } = useWeb3();
  const [activeTab, setActiveTab] = useState("spend");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [operationSuccess, setOperationSuccess] = useState<boolean | null>(null);
  const [balanceInfo, setBalanceInfo] = useState<{saldoAtual: number, saldoTotal: number} | null>(null);
  const [cardDetails, setCardDetails] = useState<any>(null);
  
  const spendForm = useForm<SpendFormValues>();
  const balanceForm = useForm<BalanceFormValues>();
  const detailsForm = useForm<DetailsFormValues>();
  
  const onSpendSubmit = async (data: SpendFormValues) => {
    if (!isConnected) return;
    
    setIsSubmitting(true);
    setOperationSuccess(null);
    
    try {
      const result = await spendGiftCardBalance(
        parseInt(data.tokenId), 
        parseInt(data.amount)
      );
      
      setOperationSuccess(result);
      if (result) {
        spendForm.reset();
      }
    } catch (error) {
      console.error("Erro ao gastar saldo:", error);
      setOperationSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const onBalanceSubmit = async (data: BalanceFormValues) => {
    if (!isConnected) return;
    
    setIsSubmitting(true);
    setBalanceInfo(null);
    
    try {
      const result = await getGiftCardBalance(parseInt(data.tokenId));
      setBalanceInfo(result);
      setOperationSuccess(result !== null);
    } catch (error) {
      console.error("Erro ao consultar saldo:", error);
      setOperationSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onDetailsSubmit = async (data: DetailsFormValues) => {
    if (!isConnected) return;
    
    setIsSubmitting(true);
    setCardDetails(null);
    
    try {
      const result = await getAdvancedGiftCardDetails(parseInt(data.tokenId));
      setCardDetails(result);
      setOperationSuccess(result !== null);
    } catch (error) {
      console.error("Erro ao consultar detalhes:", error);
      setOperationSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setOperationSuccess(null);
    setBalanceInfo(null);
    setCardDetails(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5" /> 
          Gerenciar Cartão Presente NFT
        </CardTitle>
        <CardDescription>
          Utilize e gerencie seus cartões presente NFT ERC721
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="w-full grid grid-cols-3 mb-6">
            <TabsTrigger value="spend">Gastar</TabsTrigger>
            <TabsTrigger value="balance">Saldo</TabsTrigger>
            <TabsTrigger value="details">Detalhes</TabsTrigger>
          </TabsList>
          
          <TabsContent value="spend">
            <form 
              id="spendForm" 
              onSubmit={spendForm.handleSubmit(onSpendSubmit)} 
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="spendTokenId">ID do Token NFT</Label>
                <Input
                  id="spendTokenId"
                  type="number"
                  placeholder="Ex: 123"
                  {...spendForm.register("tokenId", { 
                    required: "ID do token é obrigatório",
                    min: { value: 0, message: "ID inválido" }
                  })}
                />
                {spendForm.formState.errors.tokenId && (
                  <p className="text-sm text-red-500">
                    {spendForm.formState.errors.tokenId.message}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="spendAmount">Valor a Gastar</Label>
                <Input
                  id="spendAmount"
                  type="number"
                  placeholder="Ex: 10"
                  {...spendForm.register("amount", { 
                    required: "Valor é obrigatório",
                    min: { value: 1, message: "Valor deve ser maior que zero" }
                  })}
                />
                {spendForm.formState.errors.amount && (
                  <p className="text-sm text-red-500">
                    {spendForm.formState.errors.amount.message}
                  </p>
                )}
              </div>
              
              <Button 
                type="submit" 
                form="spendForm" 
                disabled={isSubmitting || !isConnected}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  "Gastar Saldo"
                )}
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="balance">
            <form 
              id="balanceForm" 
              onSubmit={balanceForm.handleSubmit(onBalanceSubmit)} 
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="balanceTokenId">ID do Token NFT</Label>
                <Input
                  id="balanceTokenId"
                  type="number"
                  placeholder="Ex: 123"
                  {...balanceForm.register("tokenId", { 
                    required: "ID do token é obrigatório",
                    min: { value: 0, message: "ID inválido" }
                  })}
                />
                {balanceForm.formState.errors.tokenId && (
                  <p className="text-sm text-red-500">
                    {balanceForm.formState.errors.tokenId.message}
                  </p>
                )}
              </div>
              
              <Button 
                type="submit" 
                form="balanceForm" 
                disabled={isSubmitting || !isConnected}
                className="w-full"
                variant="secondary"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Consultando...
                  </>
                ) : (
                  "Consultar Saldo"
                )}
              </Button>
            </form>
            
            {balanceInfo && (
              <div className="mt-4 p-4 border rounded-md bg-slate-50">
                <h4 className="font-medium mb-2">Informações do Saldo</h4>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Saldo Disponível:</p>
                    <p className="font-medium">{balanceInfo.saldoAtual}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Saldo Total:</p>
                    <p className="font-medium">{balanceInfo.saldoTotal}</p>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="details">
            <form 
              id="detailsForm" 
              onSubmit={detailsForm.handleSubmit(onDetailsSubmit)} 
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="detailsTokenId">ID do Token NFT</Label>
                <Input
                  id="detailsTokenId"
                  type="number"
                  placeholder="Ex: 123"
                  {...detailsForm.register("tokenId", { 
                    required: "ID do token é obrigatório",
                    min: { value: 0, message: "ID inválido" }
                  })}
                />
                {detailsForm.formState.errors.tokenId && (
                  <p className="text-sm text-red-500">
                    {detailsForm.formState.errors.tokenId.message}
                  </p>
                )}
              </div>
              
              <Button 
                type="submit" 
                form="detailsForm" 
                disabled={isSubmitting || !isConnected}
                className="w-full"
                variant="outline"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Consultando...
                  </>
                ) : (
                  <>
                    <Info className="mr-2 h-4 w-4" />
                    Ver Detalhes Completos
                  </>
                )}
              </Button>
            </form>
            
            {cardDetails && (
              <div className="mt-4 p-4 border rounded-md bg-slate-50">
                <h4 className="font-medium mb-4">Detalhes do NFT ERC721</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Valor Inicial:</p>
                    <p className="font-medium">{cardDetails.valorInicial}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Valor Usado:</p>
                    <p className="font-medium">{cardDetails.valorUsado}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Saldo Atual:</p>
                    <p className="font-medium text-green-600">{cardDetails.saldoAtual}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Categoria:</p>
                    <p className="font-medium capitalize">{cardDetails.categoria}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Status:</p>
                    <p className={`font-medium ${cardDetails.ativo ? 'text-green-600' : 'text-red-600'}`}>
                      {cardDetails.ativo ? 'Ativo' : 'Inativo'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Data de Expiração:</p>
                    <p className="font-medium">
                      {new Date(cardDetails.dataExpiracao * 1000).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
      
      {operationSuccess !== null && activeTab !== "details" && activeTab !== "balance" && (
        <CardFooter>
          <p className={`text-sm font-medium ${operationSuccess ? 'text-green-600' : 'text-red-500'}`}>
            {operationSuccess ? (
              "Operação realizada com sucesso!"
            ) : (
              "Operação falhou. Verifique os dados e tente novamente."
            )}
          </p>
        </CardFooter>
      )}
    </Card>
  );
};

export default GiftCardManager;
