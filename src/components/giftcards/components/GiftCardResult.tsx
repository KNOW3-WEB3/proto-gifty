
import React from 'react';
import { ExternalLink } from 'lucide-react';
import { categories } from '../forms/GiftCardForm';

interface GiftCardInfo {
  id: number | null;
  txHash: string | null;
  category: string;
  validity: number;
}

interface GiftCardResultProps {
  giftCardInfo: GiftCardInfo | null;
}

const GiftCardResult: React.FC<GiftCardResultProps> = ({ giftCardInfo }) => {
  if (!giftCardInfo || giftCardInfo.id === null) {
    return null;
  }

  return (
    <div className="bg-muted p-4 rounded-md border">
      <h3 className="font-medium text-lg mb-2">🎉 Cartão Presente NFT Criado!</h3>
      <div className="space-y-1 text-sm">
        <p><span className="font-bold">Token ID:</span> #{giftCardInfo.id}</p>
        <p><span className="font-bold">Categoria:</span> {categories.find(c => c.value === giftCardInfo.category)?.label}</p>
        <p><span className="font-bold">Validade:</span> {giftCardInfo.validity} dias</p>
      </div>
      
      {giftCardInfo.txHash && (
        <div className="mt-3 space-y-1">
          <a 
            href={`https://amoy.polygonscan.com/tx/${giftCardInfo.txHash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center text-blue-600 hover:underline text-sm"
          >
            <ExternalLink className="h-3 w-3 mr-1" /> Ver transação
          </a>
          <a 
            href={`https://amoy.polygonscan.com/token/0x2db5b9f9fd6d6063b7a1932bfa987811078caf69?a=${giftCardInfo.id}`}
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center text-blue-600 hover:underline text-sm"
          >
            <ExternalLink className="h-3 w-3 mr-1" /> Ver NFT
          </a>
        </div>
      )}
    </div>
  );
};

export default GiftCardResult;
