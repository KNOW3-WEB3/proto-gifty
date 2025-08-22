
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/contracts/MockVerifier.sol";
import "../src/contracts/LeanVoucherZK.sol";

contract DeployLeanVoucherZK is Script {
    function run() external {
        // Recupera a chave privada do ambiente
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Inicia a transmissão com a chave privada do deployer
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy do contrato verificador mock
        MockVerifier verifier = new MockVerifier();
        console.log("MockVerifier deployed to:", address(verifier));
        
        // Deploy do contrato LeanVoucherZK usando o endereço do verificador
        LeanVoucherZK voucher = new LeanVoucherZK(address(verifier));
        console.log("LeanVoucherZK deployed to:", address(voucher));
        
        vm.stopBroadcast();
    }
}
