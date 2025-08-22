
#!/bin/bash

# Script para verificar os contratos ZK Voucher no Polygonscan
# Execute após o deploy para verificar os contratos

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Verificação de Contratos ZK Voucher ===${NC}"

# Verificar se as variáveis de ambiente estão definidas
if [ -z "$ETHERSCAN_API_KEY" ]; then
    echo -e "${RED}Erro: ETHERSCAN_API_KEY não definida${NC}"
    exit 1
fi

if [ -z "$MOCK_VERIFIER_ADDRESS" ]; then
    echo -e "${RED}Erro: MOCK_VERIFIER_ADDRESS não definida${NC}"
    echo "Defina o endereço do MockVerifier após o deploy"
    exit 1
fi

if [ -z "$LEAN_VOUCHER_ZK_ADDRESS" ]; then
    echo -e "${RED}Erro: LEAN_VOUCHER_ZK_ADDRESS não definida${NC}"
    echo "Defina o endereço do LeanVoucherZK após o deploy"
    exit 1
fi

echo -e "${GREEN}Verificando MockVerifier...${NC}"
forge verify-contract \
    --chain-id 80002 \
    --num-of-optimizations 200 \
    --watch \
    --constructor-args $(cast abi-encode "constructor()") \
    --etherscan-api-key $ETHERSCAN_API_KEY \
    --compiler-version v0.8.20+commit.a1b79de6 \
    $MOCK_VERIFIER_ADDRESS \
    src/contracts/MockVerifier.sol:MockVerifier

echo -e "${GREEN}Verificando LeanVoucherZK...${NC}"
forge verify-contract \
    --chain-id 80002 \
    --num-of-optimizations 200 \
    --watch \
    --constructor-args $(cast abi-encode "constructor(address)" $MOCK_VERIFIER_ADDRESS) \
    --etherscan-api-key $ETHERSCAN_API_KEY \
    --compiler-version v0.8.20+commit.a1b79de6 \
    $LEAN_VOUCHER_ZK_ADDRESS \
    src/contracts/LeanVoucherZK.sol:LeanVoucherZK

echo -e "${BLUE}Verificação concluída!${NC}"
