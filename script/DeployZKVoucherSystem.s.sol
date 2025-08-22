
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/contracts/MockVerifier.sol";
import "../src/contracts/LeanVoucherZK.sol";

contract DeployZKVoucherSystem is Script {
    function run() external {
        // Recupera a chave privada do ambiente
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Inicia a transmissão com a chave privada do deployer
        vm.startBroadcast(deployerPrivateKey);
        
        console.log("Deploying ZK Voucher System...");
        console.log("Deployer address:", vm.addr(deployerPrivateKey));
        
        // Deploy do contrato verificador mock
        console.log("Deploying MockVerifier...");
        MockVerifier verifier = new MockVerifier();
        console.log("MockVerifier deployed to:", address(verifier));
        
        // Deploy do contrato LeanVoucherZK usando o endereço do verificador
        console.log("Deploying LeanVoucherZK...");
        LeanVoucherZK voucher = new LeanVoucherZK(address(verifier));
        console.log("LeanVoucherZK deployed to:", address(voucher));
        
        // Configurações adicionais
        console.log("Setting up initial configuration...");
        
        // O fee collector já é definido como o deployer no constructor
        console.log("Fee collector set to:", voucher.feeCollector());
        console.log("Verifier address:", address(voucher.verifier()));
        
        console.log("Deployment completed successfully!");
        console.log("====================================");
        console.log("Contract Addresses:");
        console.log("MockVerifier:", address(verifier));
        console.log("LeanVoucherZK:", address(voucher));
        console.log("====================================");
        
        vm.stopBroadcast();
    }
}
