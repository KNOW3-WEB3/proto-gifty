
#!/bin/bash

# Script para verificar o contrato NFTCard no Etherscan
# Uso: ./verifyNFTCard.sh <CONTRATO_ENDERECO>

if [ -z "$1" ]; then
    echo "Por favor, forneça o endereço do contrato implantado."
    echo "Uso: ./verifyNFTCard.sh <CONTRATO_ENDERECO>"
    exit 1
fi

CONTRATO_ENDERECO=$1

# Verifica o contrato no Etherscan
forge verify-contract $CONTRATO_ENDERECO src/contracts/NFTCard.sol:NFTCard --chain sepolia
