
const { run } = require("hardhat");

async function main() {
  // Endereço do contrato deployado (substitua pelo endereço real)
  const contractAddress = process.argv[2];
  
  if (!contractAddress) {
    console.error("❌ Uso: npx hardhat run scripts/verify-nftcard.js --network amoy <CONTRACT_ADDRESS>");
    process.exit(1);
  }
  
  console.log("=== VERIFICANDO CONTRATO NFTCard ===");
  console.log("Endereço:", contractAddress);
  
  try {
    await run("verify:verify", {
      address: contractAddress,
      constructorArguments: [], // NFTCard não tem argumentos no constructor
    });
    
    console.log("✅ Contrato verificado com sucesso!");
    console.log("🔗 Ver no explorer:", `https://amoy.polygonscan.com/address/${contractAddress}#code`);
    
  } catch (error) {
    if (error.message.toLowerCase().includes("already verified")) {
      console.log("ℹ️ Contrato já está verificado");
    } else {
      console.error("❌ Erro na verificação:", error);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
