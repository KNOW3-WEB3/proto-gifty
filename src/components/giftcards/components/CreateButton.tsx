
import React from 'react';
import { Button } from "@/components/ui/button";
import { Loader2 } from 'lucide-react';

interface CreateButtonProps {
  isSubmitting: boolean;
  formValue: string;
  isConnected: boolean;
  isAmoy: boolean;
  formId: string;
}

const CreateButton: React.FC<CreateButtonProps> = ({ 
  isSubmitting, 
  formValue, 
  isConnected, 
  isAmoy, 
  formId 
}) => {
  const isButtonActive = formValue && !isSubmitting;

  const getButtonText = () => {
    if (isSubmitting) {
      return (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Criando cartão presente NFT...
        </>
      );
    }
    
    if (!formValue) {
      return "Insira um valor para o cartão";
    }
    
    if (!isConnected) {
      return "Conectar MetaMask e Criar NFT";
    }
    
    if (!isAmoy) {
      return "Conecte-se à rede Amoy";
    }
    
    return "Criar Cartão Presente NFT";
  };

  return (
    <Button 
      type="submit" 
      form={formId}
      disabled={!isButtonActive}
      className={`w-full ${isButtonActive ? 'bg-primary hover:bg-primary/90' : 'bg-gray-400 cursor-not-allowed'}`}
    >
      {getButtonText()}
    </Button>
  );
};

export default CreateButton;
