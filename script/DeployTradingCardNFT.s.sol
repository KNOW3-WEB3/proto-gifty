
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "forge-std/Script.sol";
import "../src/contracts/TradingCardNFT.sol";

contract DeployTradingCardNFT is Script {
    function run() external {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");
        address initialOwner = vm.addr(deployerPrivateKey);
        
        vm.startBroadcast(deployerPrivateKey);
        
        TradingCardNFT tradingCardContract = new TradingCardNFT(initialOwner);
        
        console.log("TradingCardNFT deployed to:", address(tradingCardContract));
        console.log("Initial owner:", initialOwner);
        
        vm.stopBroadcast();
    }
}
