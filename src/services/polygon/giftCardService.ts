import { ethers } from 'ethers';
import { toast } from '@/hooks/use-toast';

// ABI atualizada para o contrato melhorado - CORRIGINDO ERRO DE SINTAXE
const GIFT_CARD_ABI = [
  // Funções ERC721 padrão
  "function name() public view returns (string memory)",
  "function symbol() public view returns (string memory)",
  "function totalSupply() public view returns (uint256)",
  "function tokenByIndex(uint256 index) public view returns (uint256)",
  "function tokenOfOwnerByIndex(address owner, uint256 index) public view returns (uint256)",
  "function balanceOf(address owner) public view returns (uint256)",
  "function ownerOf(uint256 tokenId) public view returns (address)",
  "function approve(address to, uint256 tokenId) public",
  "function getApproved(uint256 tokenId) public view returns (address)",
  "function setApprovalForAll(address operator, bool approved) public",
  "function isApprovedForAll(address owner, address operator) public view returns (bool)",
  "function transferFrom(address from, address to, uint256 tokenId) public",
  "function safeTransferFrom(address from, address to, uint256 tokenId) public",
  "function safeTransferFrom(address from, address to, uint256 tokenId, bytes calldata data) public",
  "function tokenURI(uint256 tokenId) public view returns (string memory)",
  
  // Funções específicas melhoradas
  "function criarCartaoPresente(address destinatario, uint256 valor, string memory categoria, uint256 diasValidade, string memory tokenURI) public returns (uint256)",
  "function gastarSaldo(uint256 tokenId, uint256 valor) public",
  "function transferirComTaxa(address de, address para, uint256 tokenId) public payable",
  "function saldoDisponivel(uint256 tokenId) public view returns (uint256)",
  "function detalhesCartao(uint256 tokenId) public view returns (uint256 valorInicial, uint256 valorUsado, uint256 saldoAtual, uint256 dataCriacao, uint256 dataExpiracao, string memory categoria, bool ativo, address criador)",
  "function tokensPorProprietario(address proprietario) public view returns (uint256[] memory)",
  "function revelarMetadados() public",
  "function atualizarBaseURI(string memory _novaBaseURI) public",
  "function adicionarCategoria(string memory _categoria) public",
  "function autorizarOperador(address operador, bool autorizado) public",
  "function pausar() public",
  "function despausar() public",
  "function ativarDesativarCartao(uint256 tokenId, bool _ativo) public",
  
  // Eventos
  "event CartaoCriado(uint256 indexed tokenId, address indexed destinatario, uint256 valor, string categoria, uint256 dataExpiracao)",
  "event SaldoGastado(uint256 indexed tokenId, uint256 valor, uint256 saldoRestante)",
  "event CartaoTransferido(uint256 indexed tokenId, address indexed de, address indexed para, uint256 taxa)",
  "event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)",
  "event Approval(address indexed owner, address indexed approved, uint256 indexed tokenId)",
  "event ApprovalForAll(address indexed owner, address indexed operator, bool approved)"
];

// ATENÇÃO: Atualize este endereço após fazer o deploy do contrato CartaoPresenteNFT
export const GIFT_CARD_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // Substitua pelo endereço real após deploy

export const getGiftCardContract = async (): Promise<ethers.Contract | null> => {
  try {
    console.log("🔍 INICIANDO CONEXÃO COM O CONTRATO...");
    
    if (!window.ethereum) {
      const errorMsg = "MetaMask ou outra carteira Web3 não detectada";
      console.error("❌", errorMsg);
      throw new Error(errorMsg);
    }
    
    const provider = new ethers.BrowserProvider(window.ethereum);
    
    // Verificar se está conectado
    const accounts = await provider.listAccounts();
    if (accounts.length === 0) {
      const errorMsg = "Nenhuma conta conectada. Conecte sua carteira primeiro.";
      console.error("❌", errorMsg);
      throw new Error(errorMsg);
    }
    
    const signer = await provider.getSigner();
    const signerAddress = await signer.getAddress();
    
    console.log("✅ Carteira conectada:", signerAddress);
    console.log("📍 Endereço do contrato:", GIFT_CARD_CONTRACT_ADDRESS);
    
    // Verificar se estamos na rede correta (Amoy Testnet)
    const network = await provider.getNetwork();
    console.log("🌍 Rede atual:", {
      chainId: network.chainId.toString(),
      name: network.name
    });
    
    if (network.chainId !== 80002n) {
      const errorMsg = "Conecte-se à rede Amoy (Chain ID: 80002)";
      console.error("❌", errorMsg);
      throw new Error(errorMsg);
    }
    
    const contract = new ethers.Contract(
      GIFT_CARD_CONTRACT_ADDRESS,
      GIFT_CARD_ABI,
      signer
    );
    
    // Testar se o contrato está acessível
    try {
      const contractName = await contract.name();
      const contractSymbol = await contract.symbol();
      console.log("📋 Contrato encontrado:", {
        nome: contractName,
        simbolo: contractSymbol,
        endereco: GIFT_CARD_CONTRACT_ADDRESS
      });
    } catch (contractError) {
      const errorMsg = "Contrato não encontrado ou inacessível na rede atual";
      console.error("❌", errorMsg, contractError);
      throw new Error(errorMsg);
    }
    
    return contract;
  } catch (error) {
    console.error('❌ Erro ao obter contrato NFT ERC721:', error);
    // Não exibir toast aqui para evitar notificações desnecessárias
    return null;
  }
};

export const createAdvancedGiftCard = async (
  recipientAddress: string,
  value: number,
  category: string = "compras",
  validityDays: number = 365,
  tokenURI: string = ""
): Promise<{tokenId: number | null, transactionHash: string | null}> => {
  console.log("🎯 INICIANDO PROCESSO DE CRIAÇÃO DO NFT...");
  
  try {
    const contract = await getGiftCardContract();
    if (!contract) {
      console.error("❌ Contrato não disponível");
      toast({
        title: "Erro de Conexão",
        description: "Não foi possível conectar ao contrato. Verifique sua carteira e rede.",
        variant: "destructive",
      });
      return {tokenId: null, transactionHash: null};
    }

    console.log("=== PARÂMETROS DA CRIAÇÃO ===");
    console.log(`📧 Destinatário: ${recipientAddress}`);
    console.log(`💰 Valor: ${value}`);
    console.log(`🏷️ Categoria: ${category}`);
    console.log(`📅 Validade (dias): ${validityDays}`);
    console.log(`🔗 URI: ${tokenURI || 'URI padrão será gerada'}`);
    
    // Validações antes de enviar
    if (!ethers.isAddress(recipientAddress)) {
      throw new Error("Endereço do destinatário inválido");
    }
    
    if (value <= 0) {
      throw new Error("Valor deve ser maior que zero");
    }
    
    if (!category || category.trim() === "") {
      throw new Error("Categoria não pode estar vazia");
    }
    
    console.log("✅ Validações iniciais aprovadas");
    
    // Estimar gas antes de enviar
    console.log("⛽ Estimando gas necessário...");
    let gasEstimate;
    const finalTokenURI = tokenURI || `ipfs://giftcard/${category}/${Date.now()}`;
    
    try {
      gasEstimate = await contract.criarCartaoPresente.estimateGas(
        recipientAddress,
        value,
        category,
        validityDays,
        finalTokenURI
      );
      console.log("⛽ Gas estimado:", gasEstimate.toString());
    } catch (gasError) {
      console.error("❌ Erro ao estimar gas:", gasError);
      
      let errorMessage = "Falha ao estimar gas. ";
      if (gasError.message.includes("execution reverted")) {
        errorMessage += "Verifique se você tem permissão para criar cartões ou se os parâmetros estão corretos.";
      } else if (gasError.message.includes("insufficient funds")) {
        errorMessage += "Saldo insuficiente para pagar as taxas.";
      } else {
        errorMessage += "Verifique sua conexão e tente novamente.";
      }
      
      toast({
        title: "Erro na Estimativa",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw new Error(errorMessage);
    }
    
    // Mostrar notificação de início
    toast({
      title: "Enviando Transação",
      description: "Transação sendo enviada para a blockchain...",
    });
    
    // Enviar transação
    console.log("📤 Enviando transação para a blockchain...");
    
    let tx;
    try {
      tx = await contract.criarCartaoPresente(
        recipientAddress,
        value,
        category,
        validityDays,
        finalTokenURI,
        {
          gasLimit: gasEstimate * 120n / 100n // 20% de margem de segurança
        }
      );
      
      console.log("✅ Transação enviada com sucesso!");
      console.log("🔗 Hash da transação:", tx.hash);
      
      // Notificação de transação enviada (não é erro!)
      toast({
        title: "Transação Enviada",
        description: `Aguardando confirmação... Hash: ${tx.hash.slice(0, 10)}...`,
      });
      
    } catch (txError) {
      console.error("❌ Erro ao enviar transação:", txError);
      
      let errorMessage = "Falha ao enviar transação. ";
      
      if (txError.code === 4001 || txError.message.includes("user rejected")) {
        errorMessage = "Transação cancelada pelo usuário.";
        // Não mostrar toast para cancelamento do usuário
        return {tokenId: null, transactionHash: null};
      } else if (txError.message.includes("insufficient funds")) {
        errorMessage = "Saldo insuficiente para pagar as taxas de gas.";
      } else if (txError.message.includes("execution reverted")) {
        errorMessage = "Transação rejeitada pelo contrato. Verifique os parâmetros.";
      } else if (txError.message.includes("network")) {
        errorMessage = "Erro de rede. Verifique sua conexão.";
      } else {
        errorMessage += txError.message || "Erro desconhecido";
      }
      
      toast({
        title: "Erro na Transação",
        description: errorMessage,
        variant: "destructive",
      });
      
      throw new Error(errorMessage);
    }
    
    // Aguardar confirmação
    console.log("⏳ Aguardando confirmação da blockchain...");
    
    let receipt;
    try {
      // Usar um timeout mais longo e tratar melhor os erros
      receipt = await Promise.race([
        tx.wait(),
        new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 60000) // 60 segundos
        )
      ]);
      
      console.log("🎉 Transação confirmada!");
      console.log("📄 Receipt:", receipt);
      
    } catch (waitError) {
      console.error("❌ Erro ao aguardar confirmação:", waitError);
      
      if (waitError.message === 'Timeout') {
        // Não é necessariamente um erro - a transação pode ainda estar sendo processada
        console.log("⚠️ Timeout na confirmação, mas a transação pode ainda ser válida");
        toast({
          title: "Processando",
          description: `Transação ainda sendo processada. Verifique no PolygonScan: ${tx.hash}`,
        });
        return {tokenId: null, transactionHash: tx.hash};
      }
      
      toast({
        title: "Erro na Confirmação",
        description: "Erro ao aguardar confirmação. Verifique no PolygonScan se a transação foi confirmada.",
        variant: "destructive",
      });
      throw new Error("Erro na confirmação");
    }
    
    // Verificar se a transação foi bem-sucedida
    if (!receipt || receipt.status !== 1) {
      console.error("❌ Transação falhou na blockchain");
      toast({
        title: "Transação Falhou",
        description: "A transação foi rejeitada pela blockchain.",
        variant: "destructive",
      });
      throw new Error("Transação falhou na blockchain");
    }
    
    // Extrair tokenId dos eventos
    let tokenId = null;
    
    console.log("🔍 Analisando eventos para encontrar tokenId...");
    console.log("📝 Total de logs:", receipt.logs?.length || 0);
    
    if (receipt.logs && receipt.logs.length > 0) {
      for (const log of receipt.logs) {
        if (log.address.toLowerCase() === GIFT_CARD_CONTRACT_ADDRESS.toLowerCase()) {
          try {
            const parsedLog = contract.interface.parseLog({
              topics: log.topics,
              data: log.data
            });
            
            console.log("🔍 Log parseado:", {
              name: parsedLog?.name,
              args: parsedLog?.args ? "presente" : "ausente"
            });
            
            if (parsedLog?.name === "CartaoCriado" && parsedLog.args) {
              tokenId = Number(parsedLog.args[0]);
              console.log("✅ Token ID encontrado via CartaoCriado:", tokenId);
              break;
            }
            
            if (parsedLog?.name === "Transfer" && parsedLog.args) {
              const fromAddress = parsedLog.args[0];
              if (fromAddress === "0x0000000000000000000000000000000000000000") {
                tokenId = Number(parsedLog.args[2]);
                console.log("✅ Token ID encontrado via Transfer:", tokenId);
                break;
              }
            }
          } catch (parseError) {
            console.log("⚠️ Não foi possível fazer parse do log - continuando...");
            continue;
          }
        }
      }
    }
    
    // Sucesso - mostrar notificação verde
    if (tokenId !== null) {
      console.log("🎉 NFT ERC721 criado com sucesso! Token ID:", tokenId);
      toast({
        title: "✅ NFT Criado com Sucesso!",
        description: `Gift Card NFT #${tokenId} criado na categoria ${category}!`,
      });
    } else {
      console.log("✅ NFT criado com sucesso (tokenId não identificado automaticamente)");
      toast({
        title: "✅ NFT Criado com Sucesso!",
        description: `Gift Card criado! Verifique no PolygonScan: ${receipt.hash.slice(0, 10)}...`,
      });
    }
    
    return {
      tokenId: tokenId,
      transactionHash: receipt.hash
    };
    
  } catch (error) {
    console.error('❌ ERRO GERAL ao criar NFT ERC721:', error);
    
    // Só mostrar toast de erro se não foi cancelamento do usuário
    if (error instanceof Error && !error.message.includes("cancelada pelo usuário")) {
      toast({
        title: "Erro ao Criar NFT",
        description: error.message || "Erro desconhecido ao criar o NFT.",
        variant: "destructive",
      });
    }
    
    return {tokenId: null, transactionHash: null};
  }
};

// Função compatível com o código existente
export const createGiftCard = async (
  recipientAddress: string,
  initialBalance: number,
  uri: string
): Promise<{tokenId: number | null, transactionHash: string | null}> => {
  return createAdvancedGiftCard(recipientAddress, initialBalance, "compras", 365, uri);
};

export const spendGiftCardBalance = async (
  tokenId: number,
  amount: number,
  description: string = "Compra"
): Promise<boolean> => {
  const contract = await getGiftCardContract();
  if (!contract) return false;

  try {
    console.log(`💰 Gastando ${amount} do gift card #${tokenId} - ${description}`);
    
    const tx = await contract.gastarSaldo(tokenId, amount);
    await tx.wait();

    toast({
      title: "Sucesso!",
      description: `${amount} unidades gastas do gift card #${tokenId} - ${description}.`,
    });

    return true;
  } catch (error) {
    console.error('Erro ao gastar saldo:', error);
    toast({
      title: "Erro",
      description: "Não foi possível gastar o saldo do gift card.",
      variant: "destructive",
    });
    return false;
  }
};

export const getAdvancedGiftCardDetails = async (tokenId: number) => {
  const contract = await getGiftCardContract();
  if (!contract) return null;

  try {
    const [
      valorInicial,
      valorUsado,
      saldoAtual,
      dataCriacao,
      dataExpiracao,
      categoria,
      ativo,
      criador
    ] = await contract.detalhesCartao(tokenId);

    return {
      valorInicial: Number(valorInicial),
      valorUsado: Number(valorUsado),
      saldoAtual: Number(saldoAtual),
      dataCriacao: Number(dataCriacao),
      dataExpiracao: Number(dataExpiracao),
      categoria: categoria,
      ativo: ativo,
      criador: criador
    };
  } catch (error) {
    console.error('Erro ao obter detalhes do cartão:', error);
    return null;
  }
};

export const getUserGiftCards = async (address: string): Promise<number[]> => {
  const contract = await getGiftCardContract();
  if (!contract) return [];

  try {
    const tokens = await contract.tokensPorProprietario(address);
    return tokens.map((token: any) => Number(token));
  } catch (error) {
    console.error('Erro ao obter cartões do usuário:', error);
    return [];
  }
};

export const transferGiftCardWithFee = async (
  from: string,
  to: string,
  tokenId: number,
  feeValue: string
): Promise<boolean> => {
  const contract = await getGiftCardContract();
  if (!contract) return false;

  try {
    const tx = await contract.transferirComTaxa(from, to, tokenId, {
      value: ethers.parseEther(feeValue)
    });
    
    await tx.wait();

    toast({
      title: "Sucesso!",
      description: `Cartão #${tokenId} transferido com taxa paga.`,
    });

    return true;
  } catch (error) {
    console.error('Erro ao transferir cartão:', error);
    toast({
      title: "Erro",
      description: "Não foi possível transferir o cartão presente.",
      variant: "destructive",
    });
    return false;
  }
};

// Manter funções de compatibilidade
export const getGiftCardBalance = async (tokenId: number): Promise<{saldoAtual: number, saldoTotal: number} | null> => {
  const details = await getAdvancedGiftCardDetails(tokenId);
  if (!details) return null;
  
  return {
    saldoAtual: details.saldoAtual,
    saldoTotal: details.valorInicial
  };
};

export const isGiftCardOwner = async (tokenId: number, address: string): Promise<boolean> => {
  const contract = await getGiftCardContract();
  if (!contract) return false;

  try {
    const owner = await contract.ownerOf(tokenId);
    return owner.toLowerCase() === address.toLowerCase();
  } catch (error) {
    console.error('Erro ao verificar proprietário:', error);
    return false;
  }
};

export const getGiftCardTokenURI = async (tokenId: number): Promise<string | null> => {
  const contract = await getGiftCardContract();
  if (!contract) return null;

  try {
    const uri = await contract.tokenURI(tokenId);
    return uri;
  } catch (error) {
    console.error('Erro ao obter URI:', error);
    return null;
  }
};

// Nova função para simular transações
export const getGiftCardTransactions = (tokenId: number): { description: string; amount: number; date: Date }[] => {
  // Simulação de transações baseada no tokenId para consistência
  const mockTransactions = [
    { description: 'Café Matinal', amount: 12.50, date: new Date('2024-06-08') },
    { description: 'Supermercado', amount: 137.82, date: new Date('2024-06-07') },
    { description: 'Lanchonete', amount: 25.00, date: new Date('2024-06-06') },
    { description: 'Farmácia', amount: 45.30, date: new Date('2024-06-05') },
    { description: 'Posto de Gasolina', amount: 89.90, date: new Date('2024-06-04') },
    { description: 'Restaurante', amount: 67.50, date: new Date('2024-06-03') }
  ];
  
  // Usar o tokenId para determinismo
  const seed = tokenId % mockTransactions.length;
  const numTransactions = Math.max(1, (tokenId % 4) + 1);
  
  return mockTransactions.slice(seed, seed + numTransactions);
};
