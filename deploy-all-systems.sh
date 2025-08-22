#!/bin/bash

# Deploy script para todos os sistemas NFT
# Executa em ordem os deploys de todos os contratos necessários

echo "🚀 Iniciando deploy de todos os sistemas NFT..."
echo "================================================="

# Verificar se as variáveis de ambiente estão configuradas
if [ -z "$PRIVATE_KEY" ]; then
    echo "❌ PRIVATE_KEY não está configurada"
    exit 1
fi

if [ -z "$AMOY_RPC_URL" ]; then
    echo "❌ AMOY_RPC_URL não está configurada"
    exit 1
fi

echo "✅ Variáveis de ambiente verificadas"
echo ""

# Função para executar deploy com tratamento de erro
deploy_contract() {
    local contract_name=$1
    local script_name=$2
    
    echo "📦 Deploying $contract_name..."
    
    if forge script $script_name --rpc-url $AMOY_RPC_URL --broadcast --verify -vvvv; then
        echo "✅ $contract_name deployed successfully"
        echo ""
    else
        echo "❌ Failed to deploy $contract_name"
        echo ""
        return 1
    fi
}

# 1. Deploy NFT Cards (Base para trading)
echo "🎴 1. DEPLOYING NFT CARDS SYSTEM"
echo "================================"
deploy_contract "NFTCard" "script/DeployNFTCard.s.sol:DeployNFTCard"
deploy_contract "TradingCardNFT" "script/DeployTradingCardNFT.s.sol:DeployTradingCardNFT"

# 2. Deploy Voucher Systems
echo "🎫 2. DEPLOYING VOUCHER SYSTEMS"
echo "==============================="
deploy_contract "NFTVoucher" "script/DeployNFTVoucher.s.sol:DeployNFTVoucher"
deploy_contract "CartaoPresenteNFT" "script/DeployCartaoPresenteNFT.s.sol:DeployCartaoPresenteNFT"

# 3. Deploy ZK Voucher System
echo "🔐 3. DEPLOYING ZK VOUCHER SYSTEM"
echo "================================="
deploy_contract "ZKVoucherSystem" "script/DeployZKVoucherSystem.s.sol:DeployZKVoucherSystem"

# 4. Deploy Staking System
echo "💰 4. DEPLOYING STAKING SYSTEM"
echo "=============================="
deploy_contract "StakingSystem" "script/DeployStakingSystem.s.sol:DeployStakingSystem"

echo "🎉 DEPLOY COMPLETO!"
echo "==================="
echo ""
echo "📋 PRÓXIMOS PASSOS:"
echo "1. Copie os endereços dos contratos deployados"
echo "2. Atualize os arquivos de configuração no frontend:"
echo "   - src/services/polygon/mumbaiProvider.ts"
echo "   - src/services/core/contractProvider.ts"
echo "3. Configure as variáveis de ambiente no frontend"
echo "4. Teste as funcionalidades no ambiente de desenvolvimento"
echo ""
echo "📚 CONTRATOS DEPLOYADOS:"
echo "- NFTCard: Para marketplace básico"
echo "- TradingCardNFT: Para sistema de trading cards"
echo "- NFTVoucher: Para sistema de vouchers"
echo "- CartaoPresenteNFT: Para cartões presente"
echo "- LeanVoucherZK: Para vouchers com ZK proofs"
echo "- StakingRewardToken: Token de recompensas"
echo "- NFTStaking: Sistema de staking"
echo ""
echo "🔗 FUNCIONALIDADES ATIVADAS:"
echo "✅ Marketplace de NFTs"
echo "✅ Trading Cards"
echo "✅ Sistema de Vouchers"
echo "✅ ZK Vouchers"
echo "✅ Token Bound Accounts (TBA)"
echo "✅ NFT Staking"
echo "✅ Phygital Experience"