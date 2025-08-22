
const { ethers } = require("hardhat");

async function main() {
  console.log("=== DEPLOY DO CONTRATO NFTCard ===");
  
  // Get the deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  
  // Check balance
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log("Account balance:", ethers.formatEther(balance), "MATIC");
  
  // Deploy NFTCard contract
  console.log("\nDeploying NFTCard...");
  const NFTCard = await ethers.getContractFactory("NFTCard");
  const nftCard = await NFTCard.deploy();
  
  await nftCard.waitForDeployment();
  const nftCardAddress = await nftCard.getAddress();
  
  console.log("✅ NFTCard deployed to:", nftCardAddress);
  
  // Mint a test card
  console.log("\nMinting test card...");
  const mintTx = await nftCard.mintCard(
    deployer.address,
    100, // initial balance
    1000, // limit
    "premium", // card type
    "ipfs://QmTestURI/1" // token URI
  );
  
  const receipt = await mintTx.wait();
  console.log("✅ Test card minted! Transaction:", receipt.hash);
  
  // Get card details
  const cardDetails = await nftCard.getCardDetails(1);
  console.log("\nTest Card Details:");
  console.log("- Balance:", cardDetails[0].toString());
  console.log("- Limit:", cardDetails[1].toString());
  console.log("- Active:", cardDetails[2]);
  console.log("- Type:", cardDetails[3]);
  
  console.log("\n=== DEPLOY CONCLUÍDO ===");
  console.log("Endereço do contrato NFTCard:", nftCardAddress);
  console.log("Network:", await ethers.provider.getNetwork());
  console.log("Explorer:", `https://amoy.polygonscan.com/address/${nftCardAddress}`);
  
  console.log("\n📝 PRÓXIMOS PASSOS:");
  console.log("1. Atualize o endereço do contrato em src/services/nftCardService.ts");
  console.log("2. Execute a verificação: npx hardhat verify --network amoy", nftCardAddress);
  console.log("3. Teste as funcionalidades na interface web");
  
  return nftCardAddress;
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("❌ Erro no deploy:", error);
    process.exit(1);
  });
