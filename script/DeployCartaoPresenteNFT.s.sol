
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/contracts/CartaoPresenteNFT.sol";

contract DeployCartaoPresenteNFT is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        vm.startBroadcast(deployerPrivateKey);

        // Parâmetros para o deploy
        string memory nome = "Cartao Presente NFT";
        string memory simbolo = "CPNFT";
        string memory baseURI = "ipfs://QmYourBaseURI/";
        address tesouraria = 0x742d35Cc9060C46f3B4827C82F0882D456E2C7F1; // Substituir pelo endereço real

        // Deploy do contrato CartaoPresenteNFT melhorado
        CartaoPresenteNFT giftCard = new CartaoPresenteNFT(
            nome,
            simbolo,
            baseURI,
            tesouraria
        );
        
        console.log("=== DEPLOY CONCLUIDO ===");
        console.log("CartaoPresenteNFT implantado no endereco:", address(giftCard));
        console.log("Nome:", nome);
        console.log("Simbolo:", simbolo);
        console.log("Base URI:", baseURI);
        console.log("Tesouraria:", tesouraria);
        console.log("--------------------------------------------------");
        console.log("IMPORTANTE: Copie o endereco acima e atualize-o em:");
        console.log("src/services/polygon/giftCardService.ts");
        console.log("na constante GIFT_CARD_CONTRACT_ADDRESS");
        console.log("--------------------------------------------------");
        console.log("Para verificar o contrato, execute:");
        console.log("./script/verifyCartaoPresenteNFT.sh", address(giftCard));
        console.log("--------------------------------------------------");
        console.log("Funcionalidades disponiveis:");
        console.log("- ERC721 completo com metadados");
        console.log("- Cartoes presente com categorias");
        console.log("- Sistema de validade");
        console.log("- Transferencias com taxa");
        console.log("- Metadados revelaveis");
        console.log("- Controle de pausa");
        console.log("- Operadores autorizados");

        vm.stopBroadcast();
    }
}
