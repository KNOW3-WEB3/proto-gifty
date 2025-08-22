
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { createCampaign } from '@/services/polygon/voucherService';
import { useWeb3 } from '@/contexts/Web3Context';
import { Loader2, Package } from 'lucide-react';

type FormValues = {
  name: string;
  duration: string;
  value: string;
  maxVouchers: string;
  baseURI: string;
};

const CampaignCreator = () => {
  const { isConnected } = useWeb3();
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [campaignId, setCampaignId] = useState<number | null>(null);

  const onSubmit = async (data: FormValues) => {
    if (!isConnected) return;
    
    setIsSubmitting(true);
    
    try {
      const result = await createCampaign(
        data.name,
        parseInt(data.duration),
        parseInt(data.value),
        parseInt(data.maxVouchers),
        data.baseURI || 'ipfs://'
      );
      
      if (result !== null) {
        setCampaignId(result);
        reset();
      }
    } catch (error) {
      console.error("Erro ao criar campanha:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="h-5 w-5" /> 
          Criar Nova Campanha
        </CardTitle>
        <CardDescription>
          Crie uma campanha para emitir vouchers NFT na rede Mumbai (Polygon)
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form id="campaignForm" onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome da Campanha</Label>
            <Input
              id="name"
              placeholder="Ex: Promoção de Verão"
              {...register("name", { required: "Nome é obrigatório" })}
            />
            {errors.name && <p className="text-sm text-red-500">{errors.name.message}</p>}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="duration">Duração (dias)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="Ex: 30"
                {...register("duration", { 
                  required: "Duração é obrigatória",
                  min: { value: 1, message: "Duração mínima: 1 dia" }
                })}
              />
              {errors.duration && <p className="text-sm text-red-500">{errors.duration.message}</p>}
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="value">Valor do Voucher (MATIC)</Label>
              <Input
                id="value"
                type="number"
                placeholder="Ex: 10"
                {...register("value", { 
                  required: "Valor é obrigatório",
                  min: { value: 0, message: "Valor deve ser maior que 0" }
                })}
              />
              {errors.value && <p className="text-sm text-red-500">{errors.value.message}</p>}
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="maxVouchers">Quantidade máxima de vouchers</Label>
            <Input
              id="maxVouchers"
              type="number"
              placeholder="Ex: 100"
              {...register("maxVouchers", { 
                required: "Quantidade é obrigatória",
                min: { value: 1, message: "Quantidade mínima: 1" }
              })}
            />
            {errors.maxVouchers && <p className="text-sm text-red-500">{errors.maxVouchers.message}</p>}
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="baseURI">Base URI (opcional)</Label>
            <Input
              id="baseURI"
              placeholder="Ex: ipfs://metadados/"
              {...register("baseURI")}
            />
            <p className="text-xs text-muted-foreground">URI base para metadados do voucher NFT</p>
          </div>
        </form>
      </CardContent>
      
      <CardFooter>
        <Button 
          type="submit" 
          form="campaignForm" 
          disabled={isSubmitting || !isConnected}
          className="w-full"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processando...
            </>
          ) : (
            "Criar Campanha"
          )}
        </Button>
      </CardFooter>
      
      {campaignId && (
        <CardFooter className="pt-0">
          <p className="text-sm text-green-600 font-medium">
            Campanha criada com sucesso! ID: {campaignId}
          </p>
        </CardFooter>
      )}
    </Card>
  );
};

export default CampaignCreator;
