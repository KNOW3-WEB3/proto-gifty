#!/bin/bash

echo "🚀 DEPLOYING CARTÃO PRESENTE NFT CONTRACT..."

# Verificar se as dependências estão instaladas
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependências..."
    npm install
fi

# Fazer deploy do contrato
echo "📍 Deploying ContractCartaoPresenteNFT na rede Amoy..."
forge script script/DeployCartaoPresenteNFT.s.sol:DeployCartaoPresenteNFT --rpc-url https://rpc-amoy.polygon.technology --broadcast --verify

echo "✅ Deploy concluído!"
echo "💡 Não esqueça de copiar o endereço do contrato e atualizar em:"
echo "   src/services/polygon/giftCardService.ts"