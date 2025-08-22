
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { issueVouchers } from '@/services/polygon/voucherService';
import { useWeb3 } from '@/contexts/Web3Context';
import { Loader2, TicketPlus } from 'lucide-react';

type FormValues = {
  campaignId: string;
  recipients: string;
};

const VoucherIssuer = () => {
  const { isConnected } = useWeb3();
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [issuedCount, setIssuedCount] = useState<number | null>(null);

  const onSubmit = async (data: FormValues) => {
    if (!isConnected) return;
    
    setIsSubmitting(true);
    
    try {
      // Parse the recipients (one address per line)
      const recipientAddresses = data.recipients
        .split('\n')
        .map(address => address.trim())
        .filter(address => address.length > 0 && address.startsWith('0x'));
      
      if (recipientAddresses.length === 0) {
        throw new Error("Nenhum endereço válido encontrado");
      }
      
      const result = await issueVouchers(
        parseInt(data.campaignId),
        recipientAddresses
      );
      
      if (result) {
        setIssuedCount(recipientAddresses.length);
        reset();
      }
    } catch (error) {
      console.error("Erro ao emitir vouchers:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TicketPlus className="h-5 w-5" /> 
          Emitir Vouchers
        </CardTitle>
        <CardDescription>
          Emita vouchers NFT para múltiplos endereços
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form id="voucherForm" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="campaignId">ID da Campanha</Label>
            <Input
              id="campaignId"
              type="number"
              placeholder="Ex: 123"
              {...register("campaignId", { 
                required: "ID da campanha é obrigatório",
                min: { value: 1, message: "ID deve ser maior que 0" }
              })}
            />
            {errors.campaignId && <p className="text-sm text-red-500">{errors.campaignId.message}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="recipients">Endereços Destinatários</Label>
            <Textarea
              id="recipients"
              placeholder="Um endereço por linha. Ex:&#10;0x123...&#10;0x456..."
              rows={5}
              {...register("recipients", { 
                required: "Lista de endereços é obrigatória",
                validate: value => 
                  value.split('\n')
                    .some(line => line.trim().startsWith('0x')) || 
                  "Adicione pelo menos um endereço válido"
              })}
            />
            <p className="text-xs text-muted-foreground">Um endereço por linha, começando com 0x</p>
            {errors.recipients && <p className="text-sm text-red-500">{errors.recipients.message}</p>}
          </div>
        </form>
      </CardContent>
      
      <CardFooter>
        <Button 
          type="submit" 
          form="voucherForm" 
          disabled={isSubmitting || !isConnected}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processando...
            </>
          ) : (
            "Emitir Vouchers"
          )}
        </Button>
      </CardFooter>
      
      {issuedCount !== null && (
        <CardFooter className="pt-0">
          <p className="text-sm text-green-600 font-medium">
            {issuedCount} vouchers emitidos com sucesso!
          </p>
        </CardFooter>
      )}
    </Card>
  );
};

export default VoucherIssuer;
