
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "forge-std/Script.sol";
import "../src/contracts/NFTVoucher.sol";

contract DeployNFTVoucher is Script {
    function run() external {
        // Recupera a chave privada do ambiente
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        
        // Inicia a transmissão com a chave privada do deployer
        vm.startBroadcast(deployerPrivateKey);
        
        // Deploy do contrato Registry
        NFTVoucherRegistry registry = new NFTVoucherRegistry();
        console.log("NFTVoucherRegistry deployed to:", address(registry));
        
        // Deploy do Genesis Contract
        NFTGenesisContract genesis = new NFTGenesisContract();
        console.log("NFTGenesisContract deployed to:", address(genesis));
        
        // Deploy do Voucher Implementation
        VoucherImplementation voucherImpl = new VoucherImplementation();
        console.log("VoucherImplementation deployed to:", address(voucherImpl));
        
        // Registra o Voucher Implementation no Registry
        registry.registerVoucher(address(voucherImpl));
        
        // Deploy do Campaign Manager
        CampaignManager campaignManager = new CampaignManager(
            address(genesis),
            address(voucherImpl)
        );
        console.log("CampaignManager deployed to:", address(campaignManager));
        
        // Deploy do Voucher Service
        VoucherService voucherService = new VoucherService(address(voucherImpl));
        console.log("VoucherService deployed to:", address(voucherService));
        
        // Informações sobre como usar na Amoy (Polygon)
        console.log("-------------------------------------------------------");
        console.log("IMPORTANT: Update the contract addresses in mumbaiProvider.ts");
        console.log("Amoy Network ID: 80002");
        console.log("Amoy RPC URL: https://rpc-amoy.polygon.technology");
        console.log("-------------------------------------------------------");
        
        vm.stopBroadcast();
    }
}
