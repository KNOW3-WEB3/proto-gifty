
#!/bin/bash

# Script para deploy do contrato NFTCard na rede Polygon Amoy
# Certifique-se de ter configurado o arquivo .env com PRIVATE_KEY e AMOY_RPC_URL

# Cores para output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== DEPLOY NFTCard - Polygon Amoy ===${NC}"

# Verificar se o arquivo .env existe
if [ ! -f .env ]; then
    echo -e "${RED}❌ Arquivo .env não encontrado!${NC}"
    echo -e "${YELLOW}Copie .env.example para .env e configure suas variáveis${NC}"
    exit 1
fi

# Verificar se as dependências do Hardhat estão instaladas
if [ ! -d "node_modules/@nomicfoundation/hardhat-toolbox" ]; then
    echo -e "${YELLOW}📦 Instalando dependências do Hardhat...${NC}"
    npm install --save-dev hardhat @nomicfoundation/hardhat-toolbox dotenv
fi

# Compilar contratos
echo -e "${BLUE}🔨 Compilando contratos...${NC}"
npx hardhat compile

if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Erro na compilação dos contratos${NC}"
    exit 1
fi

# Deploy do contrato
echo -e "${BLUE}🚀 Fazendo deploy do NFTCard...${NC}"
DEPLOY_OUTPUT=$(npx hardhat run scripts/deploy-nftcard.js --network amoy)
echo "$DEPLOY_OUTPUT"

# Extrair endereço do contrato do output
CONTRACT_ADDRESS=$(echo "$DEPLOY_OUTPUT" | grep "NFTCard deployed to:" | awk '{print $4}')

if [ -z "$CONTRACT_ADDRESS" ]; then
    echo -e "${RED}❌ Falha ao obter endereço do contrato${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Deploy concluído!${NC}"
echo -e "${GREEN}📍 Endereço do contrato: ${CONTRACT_ADDRESS}${NC}"
echo -e "${BLUE}🔗 Explorer: https://amoy.polygonscan.com/address/${CONTRACT_ADDRESS}${NC}"

# Verificar contrato (aguardar um pouco para propagação)
echo -e "${YELLOW}⏳ Aguardando propagação na rede (30s)...${NC}"
sleep 30

echo -e "${BLUE}🔍 Verificando contrato...${NC}"
npx hardhat run scripts/verify-nftcard.js --network amoy $CONTRACT_ADDRESS

echo -e "${GREEN}✅ Processo concluído!${NC}"
echo -e "${YELLOW}📝 PRÓXIMOS PASSOS:${NC}"
echo -e "1. Atualize o endereço do contrato em src/services/nftCardService.ts"
echo -e "2. Teste as funcionalidades na interface web"
echo -e "3. Endereço do contrato: ${CONTRACT_ADDRESS}"
