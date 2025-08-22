
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Sparkles, AlertTriangle, CheckCircle } from 'lucide-react';
import { useWeb3 } from '@/contexts/Web3Context';
import { toast } from "@/hooks/use-toast";
import { mintTBANFT } from '@/services/tbaService';

interface TBACreatorProps {
  onTBACreated: (tokenId: number) => void;
}

type FormData = {
  name: string;
  description: string;
  category: string;
  initialValue: string;
  parentTokenId?: string;
};

const TBACreator: React.FC<TBACreatorProps> = ({ onTBACreated }) => {
  const { account, isConnected } = useWeb3();
  const { register, handleSubmit, formState: { errors }, setValue, watch, reset } = useForm<FormData>();
  const [isCreating, setIsCreating] = useState(false);
  const [creationStep, setCreationStep] = useState<string>('');

  const categories = [
    { value: 'art', label: 'Arte Digital' },
    { value: 'collectible', label: 'Colecionável' },
    { value: 'gaming', label: 'Gaming' },
    { value: 'utility', label: 'Utilidade' },
    { value: 'membership', label: 'Membership' }
  ];

  const onSubmit = async (data: FormData) => {
    if (!isConnected || !account) {
      toast({
        title: "Carteira não conectada",
        description: "Por favor, conecte sua carteira para criar um TBA.",
        variant: "destructive",
      });
      return;
    }

    setIsCreating(true);
    setCreationStep('Preparando mintagem...');
    
    try {
      console.log('🚀 Iniciando criação do TBA com dados:', data);
      
      setCreationStep('Criando metadata do NFT...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setCreationStep('Fazendo mint do NFT...');
      
      // Usar o serviço real de mintagem
      const tokenId = await mintTBANFT({
        name: data.name,
        description: data.description,
        category: data.category,
        initialValue: data.initialValue,
        parentTokenId: data.parentTokenId
      });
      
      setCreationStep('Token Bound Account criado!');
      
      toast({
        title: "TBA Criado com Sucesso!",
        description: `Token Bound Account #${tokenId} foi criado e está pronto para uso.`,
      });
      
      // Limpar o formulário
      reset();
      
      // Notificar o componente pai
      onTBACreated(tokenId);
      
    } catch (error: any) {
      console.error('❌ Erro ao criar TBA:', error);
      
      toast({
        title: "Erro ao Criar TBA",
        description: error.message || "Ocorreu um erro ao criar o Token Bound Account.",
        variant: "destructive",
      });
    } finally {
      setIsCreating(false);
      setCreationStep('');
    }
  };

  if (!isConnected) {
    return (
      <Card>
        <CardContent className="text-center py-12">
          <AlertTriangle className="h-16 w-16 mx-auto text-amber-500 mb-4" />
          <h3 className="text-lg font-semibold mb-2">Carteira Necessária</h3>
          <p className="text-muted-foreground mb-4">
            Conecte sua carteira Web3 para criar Token Bound Accounts
          </p>
          <Button onClick={() => window.location.reload()}>
            Conectar Carteira
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5" />
            Criar Novo TBA
          </CardTitle>
          <CardDescription>
            Crie um NFT com carteira própria usando o padrão ERC-6551
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome do NFT</Label>
              <Input
                id="name"
                placeholder="Ex: Meu Avatar TBA"
                {...register("name", { required: "Nome é obrigatório" })}
              />
              {errors.name && (
                <p className="text-sm text-red-500">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição</Label>
              <Textarea
                id="description"
                placeholder="Descreva as características e utilidades do seu NFT..."
                {...register("description", { required: "Descrição é obrigatória" })}
              />
              {errors.description && (
                <p className="text-sm text-red-500">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Categoria</Label>
              <Select onValueChange={(value) => setValue("category", value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.value} value={category.value}>
                      {category.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="initialValue">Valor Inicial (ETH)</Label>
              <Input
                id="initialValue"
                type="number"
                step="0.001"
                placeholder="0.1"
                {...register("initialValue", { 
                  required: "Valor inicial é obrigatório",
                  min: { value: 0, message: "Valor deve ser positivo" }
                })}
              />
              {errors.initialValue && (
                <p className="text-sm text-red-500">{errors.initialValue.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="parentTokenId">NFT Pai (Opcional)</Label>
              <Input
                id="parentTokenId"
                type="number"
                placeholder="ID do NFT pai para herança"
                {...register("parentTokenId")}
              />
              <p className="text-xs text-muted-foreground">
                Se especificado, o novo NFT herdará assets do NFT pai
              </p>
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isCreating}
            >
              {isCreating ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {creationStep || 'Criando TBA...'}
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Criar Token Bound Account
                </>
              )}
            </Button>

            {/* Progress indicator */}
            {isCreating && creationStep && (
              <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <p className="text-sm text-blue-700">{creationStep}</p>
                </div>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Preview */}
      <Card>
        <CardHeader>
          <CardTitle>Preview do NFT</CardTitle>
          <CardDescription>
            Visualize como seu TBA ficará
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* NFT Preview */}
            <div className="aspect-square bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <div className="text-center text-white">
                <Sparkles className="h-16 w-16 mx-auto mb-4" />
                <p className="text-lg font-semibold">
                  {watch("name") || "Seu NFT"}
                </p>
                <Badge variant="secondary" className="mt-2">
                  Token Bound Account
                </Badge>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Categoria:</span>
                <span className="text-sm font-medium">
                  {categories.find(c => c.value === watch("category"))?.label || "Não selecionada"}
                </span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Valor Inicial:</span>
                <span className="text-sm font-medium">
                  {watch("initialValue") || "0"} ETH
                </span>
              </div>

              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Owner:</span>
                <span className="text-sm font-medium">
                  {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Conecte carteira"}
                </span>
              </div>

              {watch("parentTokenId") && (
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">NFT Pai:</span>
                  <span className="text-sm font-medium">
                    #{watch("parentTokenId")}
                  </span>
                </div>
              )}
            </div>

            {/* Capabilities */}
            <div className="border-t pt-4">
              <h4 className="font-medium mb-2">Capacidades do TBA:</h4>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Possuir ETH e tokens ERC-20
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Possuir outros NFTs
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Executar transações
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  Interagir com DApps
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default TBACreator;
