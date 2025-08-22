
import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useWeb3 } from '@/contexts/Web3Context';
import { Gift } from 'lucide-react';
import GiftCardForm, { FormValues } from './forms/GiftCardForm';
import ConnectionAlerts from './components/ConnectionAlerts';
import CreateButton from './components/CreateButton';
import GiftCardResult from './components/GiftCardResult';
import { useGiftCardCreation } from './hooks/useGiftCardCreation';

const AdvancedGiftCardCreator = () => {
  const { account, chainId } = useWeb3();
  const [formValue, setFormValue] = useState('');
  
  const {
    isSubmitting,
    giftCardInfo,
    handleCreateNFT,
    isConnected,
    isAmoy
  } = useGiftCardCreation();

  const onSubmit = async (data: FormValues) => {
    await handleCreateNFT(data);
  };

  const isAmoyNetwork = chainId === 80002;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5" />
          Criar Cartão Presente NFT Avançado
        </CardTitle>
        <CardDescription>
          Crie cartões presente NFT com categorias, validade e metadados customizados
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <ConnectionAlerts isConnected={isConnected} isAmoy={isAmoyNetwork} />
        <GiftCardForm 
          onSubmit={onSubmit}
          account={account}
          formId="advancedGiftCardForm"
          onValueChange={setFormValue}
        />
      </CardContent>
      
      <CardFooter className="flex-col items-stretch gap-4">
        <CreateButton
          isSubmitting={isSubmitting}
          formValue={formValue}
          isConnected={isConnected}
          isAmoy={isAmoyNetwork}
          formId="advancedGiftCardForm"
        />
        
        <GiftCardResult giftCardInfo={giftCardInfo} />
      </CardFooter>
    </Card>
  );
};

export default AdvancedGiftCardCreator;
