
import { ethers } from 'ethers';

// ABI para ERC-6551 Registry
const ERC6551_REGISTRY_ABI = [
  "function createAccount(address implementation, uint256 chainId, address tokenContract, uint256 tokenId, uint256 salt, bytes calldata initData) external returns (address)",
  "function account(address implementation, uint256 chainId, address tokenContract, uint256 tokenId, uint256 salt) external view returns (address)"
];

// ABI para NFT ERC-721 com mintagem
const ERC721_ABI = [
  "function mint(address to, uint256 tokenId) public",
  "function safeMint(address to, string memory uri) public returns (uint256)",
  "function tokenURI(uint256 tokenId) public view returns (string)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function totalSupply() public view returns (uint256)",
  "function nextTokenId() public view returns (uint256)"
];

// Endereços dos contratos (substitua pelos endereços reais após deploy)
const ERC6551_REGISTRY_ADDRESS = "0x02101dfB77FDE026414827Fdc604ddAF224F0921"; // Registry oficial ERC-6551
const NFT_CONTRACT_ADDRESS = "0x8371f7b528E568a52F6B342Bb73DBb2af28EC3e5"; // Seu contrato NFT
const TBA_IMPLEMENTATION_ADDRESS = "0x2D25602551487C3f3354dD80D76D54383A243358"; // Implementação TBA

interface TBAMintParams {
  name: string;
  description: string;
  category: string;
  initialValue: string;
  parentTokenId?: string;
}

/**
 * Cria um NFT e seu Token Bound Account
 */
export const mintTBANFT = async (params: TBAMintParams): Promise<number> => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const userAddress = await signer.getAddress();
    
    console.log('🚀 Iniciando mintagem do TBA NFT...');
    console.log('Parâmetros:', params);
    console.log('Endereço do usuário:', userAddress);

    // 1. Criar metadata do NFT
    const metadata = {
      name: params.name,
      description: params.description,
      image: `https://api.dicebear.com/7.x/shapes/svg?seed=${params.name}`,
      attributes: [
        {
          trait_type: "Category",
          value: params.category
        },
        {
          trait_type: "Initial Value",
          value: `${params.initialValue} ETH`
        },
        {
          trait_type: "Type",
          value: "Token Bound Account"
        },
        {
          trait_type: "Created At",
          value: new Date().toISOString()
        }
      ]
    };

    const tokenURI = `data:application/json;base64,${btoa(JSON.stringify(metadata))}`;

    // 2. Conectar ao contrato NFT
    console.log('📝 Conectando ao contrato NFT...');
    const nftContract = new ethers.Contract(NFT_CONTRACT_ADDRESS, ERC721_ABI, signer);
    
    // 3. Obter próximo tokenId
    let tokenId: number;
    try {
      // Tentar obter o próximo tokenId do contrato
      const nextId = await nftContract.nextTokenId();
      tokenId = Number(nextId);
    } catch (error) {
      // Fallback: usar totalSupply + 1
      try {
        const totalSupply = await nftContract.totalSupply();
        tokenId = Number(totalSupply) + 1;
      } catch (error) {
        // Último fallback: gerar ID aleatório
        tokenId = Math.floor(Math.random() * 1000000) + 1;
      }
    }
    
    console.log('🎯 Token ID escolhido:', tokenId);

    // 4. Fazer mint do NFT
    console.log('⛏️ Fazendo mint do NFT...');
    let mintTx;
    
    try {
      // Tentar safeMint primeiro (se o contrato suportar)
      mintTx = await nftContract.safeMint(userAddress, tokenURI);
      console.log('✅ SafeMint executado');
    } catch (error) {
      console.log('⚠️ SafeMint falhou, tentando mint simples...');
      try {
        // Fallback para mint simples
        mintTx = await nftContract.mint(userAddress, tokenId);
        console.log('✅ Mint simples executado');
      } catch (mintError) {
        console.error('❌ Erro no mint:', mintError);
        throw new Error(`Falha ao fazer mint do NFT: ${mintError.message}`);
      }
    }
    
    console.log('⏳ Aguardando confirmação do mint...');
    const mintReceipt = await mintTx.wait();
    console.log('✅ NFT mintado com sucesso!', mintReceipt);

    // 5. Aguardar um pouco para garantir que o NFT foi mintado
    await new Promise(resolve => setTimeout(resolve, 2000));

    // 6. Criar o Token Bound Account
    console.log('🏦 Criando Token Bound Account...');
    const registryContract = new ethers.Contract(ERC6551_REGISTRY_ADDRESS, ERC6551_REGISTRY_ABI, signer);
    
    const network = await provider.getNetwork();
    const chainId = network.chainId;
    const salt = 0; // Salt determinístico
    const initData = "0x"; // Dados de inicialização vazios

    // Predizer o endereço do TBA antes de criar
    let tbaAddress;
    try {
      tbaAddress = await registryContract.account(
        TBA_IMPLEMENTATION_ADDRESS,
        chainId,
        NFT_CONTRACT_ADDRESS,
        tokenId,
        salt
      );
      console.log('🔮 Endereço predito do TBA:', tbaAddress);
    } catch (error) {
      console.log('⚠️ Não foi possível predizer o endereço do TBA');
    }

    // Criar o Token Bound Account
    const createAccountTx = await registryContract.createAccount(
      TBA_IMPLEMENTATION_ADDRESS,
      chainId,
      NFT_CONTRACT_ADDRESS,
      tokenId,
      salt,
      initData
    );

    console.log('⏳ Aguardando criação do TBA...');
    const tbaReceipt = await createAccountTx.wait();
    console.log('✅ Token Bound Account criado com sucesso!', tbaReceipt);

    // 7. Se foi especificado um valor inicial, enviar ETH para o TBA
    if (params.initialValue && parseFloat(params.initialValue) > 0) {
      console.log('💰 Enviando valor inicial para o TBA...');
      try {
        const valueInWei = ethers.parseEther(params.initialValue);
        const fundTx = await signer.sendTransaction({
          to: tbaAddress,
          value: valueInWei
        });
        await fundTx.wait();
        console.log('✅ TBA financiado com sucesso!');
      } catch (error) {
        console.log('⚠️ Erro ao financiar TBA:', error);
        // Não falhar por isso, o TBA foi criado com sucesso
      }
    }

    return tokenId;

  } catch (error: any) {
    console.error('❌ Erro ao criar TBA NFT:', error);
    
    // Tratamento de erros específicos
    if (error.code === 'INSUFFICIENT_FUNDS') {
      throw new Error('Saldo insuficiente para pagar as taxas de gas');
    } else if (error.code === 'USER_REJECTED') {
      throw new Error('Transação rejeitada pelo usuário');
    } else if (error.message?.includes('execution reverted')) {
      throw new Error('Transação revertida pelo contrato. Verifique se o contrato está configurado corretamente.');
    } else if (error.message?.includes('network')) {
      throw new Error('Erro de rede. Verifique sua conexão com a blockchain.');
    } else {
      throw new Error(`Erro ao criar TBA: ${error.message || 'Erro desconhecido'}`);
    }
  }
};

/**
 * Calcula o endereço do Token Bound Account sem criá-lo
 */
export const predictTBAAddress = async (tokenId: number): Promise<string> => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }

  try {
    const provider = new ethers.BrowserProvider(window.ethereum);
    const registryContract = new ethers.Contract(ERC6551_REGISTRY_ADDRESS, ERC6551_REGISTRY_ABI, provider);
    
    const network = await provider.getNetwork();
    const chainId = network.chainId;
    const salt = 0;
    
    const tbaAddress = await registryContract.account(
      TBA_IMPLEMENTATION_ADDRESS,
      chainId,
      NFT_CONTRACT_ADDRESS,
      tokenId,
      salt
    );
    
    return tbaAddress;
  } catch (error) {
    console.error('Erro ao predizer endereço TBA:', error);
    throw error;
  }
};

/**
 * Verifica se um TBA já existe para um tokenId
 */
export const checkTBAExists = async (tokenId: number): Promise<boolean> => {
  try {
    const tbaAddress = await predictTBAAddress(tokenId);
    const provider = new ethers.BrowserProvider(window.ethereum);
    const code = await provider.getCode(tbaAddress);
    return code !== "0x";
  } catch (error) {
    console.error('Erro ao verificar existência do TBA:', error);
    return false;
  }
};
