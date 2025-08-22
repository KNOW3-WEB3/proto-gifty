
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { redeemVoucher, transferVoucher } from '@/services/polygon/voucherService';
import { useWeb3 } from '@/contexts/Web3Context';
import { Loader2, Ticket, ArrowRightLeft } from 'lucide-react';

type RedeemFormValues = {
  tokenId: string;
};

type TransferFormValues = {
  tokenId: string;
  toAddress: string;
};

const VoucherManager = () => {
  const { isConnected } = useWeb3();
  const [activeTab, setActiveTab] = useState("redeem");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [operationSuccess, setOperationSuccess] = useState<boolean | null>(null);
  
  const redeemForm = useForm<RedeemFormValues>();
  const transferForm = useForm<TransferFormValues>();
  
  const onRedeemSubmit = async (data: RedeemFormValues) => {
    if (!isConnected) return;
    
    setIsSubmitting(true);
    setOperationSuccess(null);
    
    try {
      const result = await redeemVoucher(parseInt(data.tokenId));
      setOperationSuccess(result);
      if (result) {
        redeemForm.reset();
      }
    } catch (error) {
      console.error("Erro ao resgatar voucher:", error);
      setOperationSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const onTransferSubmit = async (data: TransferFormValues) => {
    if (!isConnected) return;
    
    setIsSubmitting(true);
    setOperationSuccess(null);
    
    try {
      const result = await transferVoucher(parseInt(data.tokenId), data.toAddress);
      setOperationSuccess(result);
      if (result) {
        transferForm.reset();
      }
    } catch (error) {
      console.error("Erro ao transferir voucher:", error);
      setOperationSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setOperationSuccess(null);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ticket className="h-5 w-5" /> 
          Gerenciar Vouchers
        </CardTitle>
        <CardDescription>
          Resgate ou transfira seus vouchers NFT
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="w-full grid grid-cols-2 mb-6">
            <TabsTrigger value="redeem">Resgatar</TabsTrigger>
            <TabsTrigger value="transfer">Transferir</TabsTrigger>
          </TabsList>
          
          <TabsContent value="redeem">
            <form 
              id="redeemForm" 
              onSubmit={redeemForm.handleSubmit(onRedeemSubmit)} 
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="redeemTokenId">ID do Voucher</Label>
                <Input
                  id="redeemTokenId"
                  type="number"
                  placeholder="Ex: 123"
                  {...redeemForm.register("tokenId", { 
                    required: "ID do voucher é obrigatório",
                    min: { value: 1, message: "ID deve ser maior que 0" }
                  })}
                />
                {redeemForm.formState.errors.tokenId && (
                  <p className="text-sm text-red-500">
                    {redeemForm.formState.errors.tokenId.message}
                  </p>
                )}
              </div>
              
              <Button 
                type="submit" 
                form="redeemForm" 
                disabled={isSubmitting || !isConnected}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  "Resgatar Voucher"
                )}
              </Button>
            </form>
          </TabsContent>
          
          <TabsContent value="transfer">
            <form 
              id="transferForm" 
              onSubmit={transferForm.handleSubmit(onTransferSubmit)} 
              className="space-y-4"
            >
              <div className="space-y-2">
                <Label htmlFor="transferTokenId">ID do Voucher</Label>
                <Input
                  id="transferTokenId"
                  type="number"
                  placeholder="Ex: 123"
                  {...transferForm.register("tokenId", { 
                    required: "ID do voucher é obrigatório",
                    min: { value: 1, message: "ID deve ser maior que 0" }
                  })}
                />
                {transferForm.formState.errors.tokenId && (
                  <p className="text-sm text-red-500">
                    {transferForm.formState.errors.tokenId.message}
                  </p>
                )}
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="toAddress">Endereço Destinatário</Label>
                <Input
                  id="toAddress"
                  placeholder="Ex: 0x123..."
                  {...transferForm.register("toAddress", { 
                    required: "Endereço é obrigatório",
                    pattern: {
                      value: /^0x[a-fA-F0-9]{40}$/,
                      message: "Endereço inválido"
                    }
                  })}
                />
                {transferForm.formState.errors.toAddress && (
                  <p className="text-sm text-red-500">
                    {transferForm.formState.errors.toAddress.message}
                  </p>
                )}
              </div>
              
              <Button 
                type="submit"
                variant="outline"
                form="transferForm" 
                disabled={isSubmitting || !isConnected}
                className="w-full"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processando...
                  </>
                ) : (
                  <>
                    <ArrowRightLeft className="mr-2 h-4 w-4" />
                    Transferir Voucher
                  </>
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </CardContent>
      
      {operationSuccess !== null && (
        <CardFooter>
          <p className={`text-sm font-medium ${operationSuccess ? 'text-green-600' : 'text-red-500'}`}>
            {operationSuccess ? (
              activeTab === "redeem" ? 
                "Voucher resgatado com sucesso!" : 
                "Voucher transferido com sucesso!"
            ) : (
              "Operação falhou. Verifique os dados e tente novamente."
            )}
          </p>
        </CardFooter>
      )}
    </Card>
  );
};

export default VoucherManager;
