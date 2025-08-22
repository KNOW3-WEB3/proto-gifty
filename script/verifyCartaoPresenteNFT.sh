
#!/bin/bash

# Verifica se o endereço do contrato foi fornecido
if [ -z "$1" ]; then
    echo "Por favor, forneça o endereço do contrato como parâmetro."
    echo "Uso: ./verifyCartaoPresenteNFT.sh 0xEnderecoDoContrato"
    exit 1
fi

CONTRACT_ADDRESS=$1

echo "Verificando contrato CartaoPresenteNFT em $CONTRACT_ADDRESS na rede Amoy..."
echo "Após a verificação bem-sucedida, atualize o endereço em src/services/polygon/giftCardService.ts"

# Verifica o contrato na rede Amoy
forge verify-contract --chain amoy --watch \
    $CONTRACT_ADDRESS \
    src/contracts/CartaoPresenteNFT.sol:CartaoPresenteNFT

