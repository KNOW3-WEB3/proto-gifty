
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/contracts/NFTCard.sol";

contract DeployNFTCard is Script {
    function run() external {
        // Recupera a chave privada do ambiente
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Inicia a transmissão com a chave privada do deployer
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy do contrato NFTCard
        NFTCard nftCard = new NFTCard();
        
        // Registra o endereço do contrato no console para facilitar a configuração
        console.log("NFTCard deployed to:", address(nftCard));
        
        vm.stopBroadcast();
    }
}
