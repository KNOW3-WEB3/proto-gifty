
#!/bin/bash

# Script simplificado para deploy do sistema ZK Voucher
# Execute: chmod +x deploy-zk-voucher.sh && ./deploy-zk-voucher.sh

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== Deploy do Sistema ZK Voucher ===${NC}"

# Verificar se o arquivo .env existe
if [ ! -f .env ]; then
    echo -e "${YELLOW}Arquivo .env não encontrado. Criando a partir do exemplo...${NC}"
    cp .env.example .env
    echo -e "${RED}Por favor, edite o arquivo .env com suas configurações e execute novamente.${NC}"
    exit 1
fi

# Carregar variáveis de ambiente
source .env

# Verificar se a PRIVATE_KEY está definida
if [ -z "$PRIVATE_KEY" ]; then
    echo -e "${RED}Erro: PRIVATE_KEY não definida no arquivo .env${NC}"
    exit 1
fi

# Verificar se a AMOY_RPC_URL está definida
if [ -z "$AMOY_RPC_URL" ]; then
    echo -e "${RED}Erro: AMOY_RPC_URL não definida no arquivo .env${NC}"
    exit 1
fi

echo -e "${GREEN}Iniciando deploy na rede Polygon Amoy...${NC}"

# Executar o deploy
forge script script/DeployZKVoucherSystem.s.sol:DeployZKVoucherSystem \
    --rpc-url $AMOY_RPC_URL \
    --private-key $PRIVATE_KEY \
    --broadcast \
    --verify \
    --etherscan-api-key $ETHERSCAN_API_KEY \
    -vvvv

if [ $? -eq 0 ]; then
    echo -e "${GREEN}Deploy concluído com sucesso!${NC}"
    echo -e "${YELLOW}Importante: Copie os endereços dos contratos e atualize o arquivo zkVoucherService.ts${NC}"
    echo -e "${BLUE}Próximos passos:${NC}"
    echo "1. Copie o endereço do LeanVoucherZK do output acima"
    echo "2. Atualize LEAN_VOUCHER_ADDRESS em src/services/zk/zkVoucherService.ts"
    echo "3. Teste a mintagem de vouchers na interface"
else
    echo -e "${RED}Erro durante o deploy. Verifique os logs acima.${NC}"
    exit 1
fi
