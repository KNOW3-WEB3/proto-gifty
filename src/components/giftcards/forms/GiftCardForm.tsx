
import React from 'react';
import { useForm } from 'react-hook-form';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Calendar, Tag } from 'lucide-react';

export type FormValues = {
  recipient: string;
  value: string;
  category: string;
  validityDays: string;
  customURI: string;
  useCustomValidity: boolean;
};

export const categories = [
  { value: "alimentacao", label: "Alimentação", icon: "🍽️" },
  { value: "entretenimento", label: "Entretenimento", icon: "🎭" },
  { value: "compras", label: "Compras", icon: "🛍️" },
  { value: "servicos", label: "Serviços", icon: "⚙️" }
];

interface GiftCardFormProps {
  onSubmit: (data: FormValues) => void;
  account: string | null;
  formId: string;
  onValueChange?: (value: string) => void;
}

const GiftCardForm: React.FC<GiftCardFormProps> = ({ onSubmit, account, formId, onValueChange }) => {
  const { register, handleSubmit, formState: { errors }, reset, watch, setValue } = useForm<FormValues>({
    defaultValues: {
      recipient: '',
      value: '',
      category: 'compras',
      validityDays: '365',
      customURI: '',
      useCustomValidity: false
    }
  });

  const useCustomValidity = watch('useCustomValidity');
  const valueField = watch('value');

  React.useEffect(() => {
    if (onValueChange) {
      onValueChange(valueField);
    }
  }, [valueField, onValueChange]);

  React.useEffect(() => {
    if (onSubmit) {
      // Reset form when component mounts
      reset();
    }
  }, [reset]);

  return (
    <form id={formId} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="recipient">Endereço do Destinatário</Label>
          <Input
            id="recipient"
            placeholder={account ? `Usar meu endereço (${account.slice(0, 6)}...)` : "0x..."}
            {...register("recipient", {
              validate: value => {
                if (!value) return true; // Opcional
                return /^0x[a-fA-F0-9]{40}$/.test(value) || "Endereço Ethereum inválido";
              }
            })}
          />
          {errors.recipient && <p className="text-sm text-red-500">{errors.recipient.message}</p>}
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="value">Valor do Cartão</Label>
          <Input
            id="value"
            type="number"
            placeholder="Ex: 100"
            {...register("value", { 
              required: "Valor é obrigatório",
              min: { value: 1, message: "Valor deve ser maior que zero" }
            })}
          />
          {errors.value && <p className="text-sm text-red-500">{errors.value.message}</p>}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="category">Categoria do Cartão</Label>
        <Select onValueChange={(value) => setValue('category', value)} defaultValue="compras">
          <SelectTrigger>
            <SelectValue placeholder="Selecione uma categoria" />
          </SelectTrigger>
          <SelectContent>
            {categories.map((category) => (
              <SelectItem key={category.value} value={category.value}>
                <span className="flex items-center gap-2">
                  <span>{category.icon}</span>
                  {category.label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Switch
            id="customValidity"
            {...register("useCustomValidity")}
            onCheckedChange={(checked) => setValue('useCustomValidity', checked)}
          />
          <Label htmlFor="customValidity" className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Definir validade customizada
          </Label>
        </div>
        
        {useCustomValidity && (
          <div className="space-y-2">
            <Label htmlFor="validityDays">Validade (dias)</Label>
            <Input
              id="validityDays"
              type="number"
              placeholder="Ex: 30, 90, 365"
              {...register("validityDays", {
                min: { value: 1, message: "Validade deve ser pelo menos 1 dia" },
                max: { value: 3650, message: "Validade máxima de 10 anos" }
              })}
            />
            {errors.validityDays && <p className="text-sm text-red-500">{errors.validityDays.message}</p>}
            <p className="text-xs text-muted-foreground">
              Deixe 0 para cartão sem data de expiração
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="customURI" className="flex items-center gap-2">
          <Tag className="h-4 w-4" />
          URI dos Metadados (opcional)
        </Label>
        <Input
          id="customURI"
          placeholder="ipfs://... ou https://..."
          {...register("customURI")}
        />
        <p className="text-xs text-muted-foreground">
          URI personalizada para os metadados do NFT
        </p>
      </div>
    </form>
  );
};

export default GiftCardForm;
