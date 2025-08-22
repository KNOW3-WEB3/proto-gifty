
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/contracts/NFTStaking.sol";

contract DeployNFTStaking is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address nftTokenAddress = vm.envAddress("NFT_TOKEN_ADDRESS"); // Endereço do NFT que será usado para staking
        
        vm.startBroadcast(deployerPrivateKey);
        
        NFTStaking stakingContract = new NFTStaking(nftTokenAddress);
        
        console.log("NFTStaking deployed to:", address(stakingContract));
        console.log("NFT Token Address:", nftTokenAddress);
        
        vm.stopBroadcast();
    }
}
