
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/contracts/StakingRewardToken.sol";
import "../src/contracts/NFTStaking.sol";

contract DeployStakingSystem is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address nftTokenAddress = vm.envAddress("NFT_TOKEN_ADDRESS"); // Endereço do NFT que será usado para staking
        
        vm.startBroadcast(deployerPrivateKey);
        
        // 1. Deploy do token de recompensas
        StakingRewardToken rewardToken = new StakingRewardToken();
        console.log("StakingRewardToken deployed to:", address(rewardToken));
        
        // 2. Deploy do contrato de staking
        NFTStaking stakingContract = new NFTStaking(nftTokenAddress, address(rewardToken));
        console.log("NFTStaking deployed to:", address(stakingContract));
        
        // 3. Autorizar o contrato de staking a mintar tokens de recompensa
        rewardToken.setAuthorizedMinter(address(stakingContract), true);
        console.log("Staking contract authorized to mint reward tokens");
        
        // 4. Opcional: Transferir alguns tokens iniciais para o contrato de staking para testes
        uint256 initialStakingBalance = 1_000_000 * 10**18; // 1 milhão de tokens
        rewardToken.transfer(address(stakingContract), initialStakingBalance);
        console.log("Transferred initial tokens to staking contract");
        
        console.log("=== Deployment Summary ===");
        console.log("NFT Token Address:", nftTokenAddress);
        console.log("Reward Token Address:", address(rewardToken));
        console.log("Staking Contract Address:", address(stakingContract));
        console.log("Initial Reward Rate:", stakingContract.rewardRate(), "tokens per second");
        
        vm.stopBroadcast();
    }
}
