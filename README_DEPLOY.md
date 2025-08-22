# 🚀 Guia de Deploy dos Smart Contracts

Este guia explica como ativar e fazer deploy de todos os sistemas NFT do projeto.

## 📋 Pré-requisitos

1. **Configurar variáveis de ambiente** no arquivo `.env`:
```bash
PRIVATE_KEY=sua_chave_privada_aqui
AMOY_RPC_URL=https://rpc-amoy.polygon.technology/
ETHERSCAN_API_KEY=sua_api_key_do_polygonscan
```

2. **Instalar dependências**:
```bash
npm install
forge install
```

## 🎯 Deploy Completo (Recomendado)

Execute todos os sistemas de uma vez:

```bash
chmod +x deploy-all-systems.sh
./deploy-all-systems.sh
```

## 🔧 Deploy Individual

### 1. Sistema de Vouchers NFT
```bash
forge script script/DeployNFTVoucher.s.sol:DeployNFTVoucher --rpc-url $AMOY_RPC_URL --broadcast --verify -vvvv
```

### 2. Sistema ZK Vouchers
```bash
forge script script/DeployZKVoucherSystem.s.sol:DeployZKVoucherSystem --rpc-url $AMOY_RPC_URL --broadcast --verify -vvvv
```

### 3. Sistema de Staking NFT
```bash
forge script script/DeployStakingSystem.s.sol:DeployStakingSystem --rpc-url $AMOY_RPC_URL --broadcast --verify -vvvv
```

### 4. Trading Cards NFT
```bash
forge script script/DeployTradingCardNFT.s.sol:DeployTradingCardNFT --rpc-url $AMOY_RPC_URL --broadcast --verify -vvvv
```

### 5. NFT Cards (Marketplace)
```bash
forge script script/DeployNFTCard.s.sol:DeployNFTCard --rpc-url $AMOY_RPC_URL --broadcast --verify -vvvv
```

### 6. Cartão Presente NFT
```bash
forge script script/DeployCartaoPresenteNFT.s.sol:DeployCartaoPresenteNFT --rpc-url $AMOY_RPC_URL --broadcast --verify -vvvv
```

## 📝 Após o Deploy

1. **Copie os endereços dos contratos** que aparecem no console
2. **Atualize o arquivo** `src/config/contractAddresses.ts` com os endereços reais
3. **Teste as funcionalidades** no frontend

## 🔍 Verificar Contratos

Os contratos são automaticamente verificados durante o deploy. Para verificar manualmente:

```bash
forge verify-contract <ENDERECO_CONTRATO> <NOME_CONTRATO> --chain-id 80002 --etherscan-api-key $ETHERSCAN_API_KEY
```

## 🌐 Sistemas Ativados

Após o deploy, você terá acesso a:

- ✅ **Marketplace de NFTs** - Compra e venda de NFT Cards
- ✅ **Trading Cards** - Sistema de cartas colecionáveis  
- ✅ **Sistema de Vouchers** - Criação e gestão de vouchers NFT
- ✅ **ZK Vouchers** - Vouchers com provas zero-knowledge
- ✅ **Token Bound Accounts** - Contas vinculadas a NFTs
- ✅ **NFT Staking** - Sistema de staking com recompensas
- ✅ **Phygital Experience** - Experiências físicas + digitais

## ⚠️ Problemas Comuns

1. **Erro de gas insuficiente**: Aumente o gas limit no script
2. **Verificação falhou**: Execute a verificação manual
3. **RPC não responde**: Troque para outro RPC endpoint

## 📱 Configuração Frontend

Após o deploy, atualize:
- `src/config/contractAddresses.ts` - endereços dos contratos
- `src/services/polygon/mumbaiProvider.ts` - configurações de rede
- Variáveis de ambiente do frontend se necessário

## 🎉 Pronto!

Todos os sistemas estão agora deployados e prontos para uso na rede Amoy (Polygon Testnet).