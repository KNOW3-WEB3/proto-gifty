
import { ethers } from 'ethers';
import { toast } from '@/hooks/use-toast';
import { getAmoyProvider } from '../polygon/mumbaiProvider';

// ABI do contrato LeanVoucherZK (resumido)
const LEAN_VOUCHER_ABI = [
  // Funções de leitura
  "function getBalance(uint256 tokenId) external view returns (uint256)",
  "function isUsed(uint256 tokenId) external view returns (bool)",
  "function getRewardsBalance(address user) external view returns (uint256)",
  
  // Funções de escrita
  "function mint(address to, uint256 initialBalance, string memory uri) external payable returns (uint256)",
  "function recharge(uint256 tokenId, uint256 amount) external",
  "function redeem(uint256 tokenId, uint256[2] calldata a, uint256[2][2] calldata b, uint256[2] calldata c, uint256[] calldata pubSignals) external",
  
  // Eventos
  "event CardMinted(address indexed to, uint256 indexed tokenId, uint256 initialBalance)",
  "event CardRecharged(uint256 indexed tokenId, uint256 amount, uint256 newBalance)",
  "event CardRedeemed(uint256 indexed tokenId, uint256 amount, uint256 remainingBalance)",
  "event CashbackEarned(address indexed user, uint256 amount, uint256 newTotalBalance)"
];

// Endereço do contrato para Polygon Amoy - PRECISA SER ATUALIZADO APÓS DEPLOY
const LEAN_VOUCHER_ADDRESS = "0x1234567890123456789012345678901234567890";

/**
 * Obtém o contrato ZK Voucher conectado à carteira
 */
export const getZKVoucherContract = async (): Promise<ethers.Contract | null> => {
  const provider = await getAmoyProvider();
  if (!provider) return null;

  try {
    const signer = await provider.getSigner();
    return new ethers.Contract(LEAN_VOUCHER_ADDRESS, LEAN_VOUCHER_ABI, signer);
  } catch (error) {
    console.error('Erro ao obter contrato ZK Voucher:', error);
    toast({
      title: "Erro",
      description: "Não foi possível conectar ao contrato ZK Voucher.",
      variant: "destructive",
    });
    return null;
  }
};

/**
 * Minta um voucher ZK real no blockchain
 */
export const mintZKVoucher = async (
  to: string,
  initialBalance: number,
  metadata: string
): Promise<number | null> => {
  console.log('Iniciando mintagem real de voucher ZK...', { to, initialBalance, metadata });

  // Verifica se o endereço do contrato foi configurado
  if (LEAN_VOUCHER_ADDRESS === "0x1234567890123456789012345678901234567890") {
    console.log('Modo demonstração - contrato não deployado');
    
    // Simula o processo de mintagem para demonstração
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const tokenId = Math.floor(Math.random() * 10000) + 1;
    
    console.log('Voucher ZK simulado criado:', { tokenId, to, initialBalance });
    
    toast({
      title: "Voucher ZK criado! (Demonstração)",
      description: `Voucher #${tokenId} simulado para ${to.substring(0, 8)}... Deploy o contrato para usar no blockchain real.`,
    });

    return tokenId;
  }

  try {
    const contract = await getZKVoucherContract();
    if (!contract) return null;

    // Calcula a taxa de mintagem (0.4% do valor)
    const fee = BigInt(Math.floor(initialBalance * 0.004 * 1e18)); // Convertendo para wei

    console.log('Preparando transação de mintagem...', { fee: fee.toString() });

    // Chama a função mint do contrato
    const tx = await contract.mint(to, initialBalance, metadata, {
      value: fee
    });

    console.log('Transação enviada:', tx.hash);
    
    toast({
      title: "Transação enviada",
      description: `Aguardando confirmação... Hash: ${tx.hash.substring(0, 10)}...`,
    });

    // Aguarda a confirmação da transação
    const receipt = await tx.wait();
    console.log('Transação confirmada:', receipt);

    // Extrai o tokenId do evento emitido
    const mintEvent = receipt.logs.find((log: any) => {
      try {
        const parsed = contract.interface.parseLog(log);
        return parsed?.name === 'CardMinted';
      } catch {
        return false;
      }
    });

    let tokenId = null;
    if (mintEvent) {
      const parsed = contract.interface.parseLog(mintEvent);
      tokenId = Number(parsed?.args?.tokenId || 0);
    }

    console.log('Voucher ZK mintado com sucesso:', { tokenId, to, initialBalance });
    
    toast({
      title: "Voucher ZK criado!",
      description: `Voucher #${tokenId} emitido com sucesso na blockchain!`,
    });

    return tokenId;
  } catch (error: any) {
    console.error('Erro ao emitir voucher ZK:', error);
    
    let errorMessage = "Ocorreu um erro ao emitir o voucher ZK.";
    
    if (error.code === 'INSUFFICIENT_FUNDS') {
      errorMessage = "Saldo insuficiente para pagar a taxa de gas.";
    } else if (error.code === 'USER_REJECTED') {
      errorMessage = "Transação rejeitada pelo usuário.";
    } else if (error.message?.includes('execution reverted')) {
      errorMessage = "Transação falhou na execução do contrato.";
    }
    
    toast({
      title: "Erro na emissão",
      description: errorMessage,
      variant: "destructive",
    });
    return null;
  }
};

/**
 * Recarrega um voucher ZK
 */
export const rechargeZKVoucher = async (
  tokenId: number,
  amount: number
): Promise<boolean> => {
  console.log('Recarregando voucher ZK...', { tokenId, amount });

  if (LEAN_VOUCHER_ADDRESS === "0x1234567890123456789012345678901234567890") {
    // Modo demonstração
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Sucesso! (Demonstração)",
      description: `Voucher ZK ${tokenId} simulado recarregado com ${amount} créditos.`,
    });
    return true;
  }

  try {
    const contract = await getZKVoucherContract();
    if (!contract) return false;

    const tx = await contract.recharge(tokenId, amount);
    console.log('Transação de recarga enviada:', tx.hash);
    
    await tx.wait();
    
    toast({
      title: "Sucesso!",
      description: `Voucher ZK ${tokenId} recarregado com ${amount} créditos.`,
    });

    return true;
  } catch (error) {
    console.error('Erro ao recarregar voucher ZK:', error);
    toast({
      title: "Erro",
      description: "Não foi possível recarregar o voucher ZK.",
      variant: "destructive",
    });
    return false;
  }
};

/**
 * Resgata um voucher ZK com prova ZK (simplificada para demonstração)
 */
export const redeemZKVoucher = async (
  tokenId: number,
  amount: number
): Promise<boolean> => {
  console.log('Resgatando voucher ZK...', { tokenId, amount });

  if (LEAN_VOUCHER_ADDRESS === "0x1234567890123456789012345678901234567890") {
    // Modo demonstração
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    toast({
      title: "Sucesso! (Demonstração)",
      description: `Voucher ZK ${tokenId} simulado resgatado com ${amount} créditos.`,
    });
    return true;
  }

  try {
    const contract = await getZKVoucherContract();
    if (!contract) return false;

    // Para demonstração, usamos uma prova ZK simplificada
    // Em produção, isso viria de um sistema ZK real
    const mockProof = {
      a: [1, 2],
      b: [[1, 2], [3, 4]],
      c: [5, 6],
      pubSignals: [tokenId, amount] // tokenId e amount como sinais públicos
    };

    const tx = await contract.redeem(
      tokenId, 
      mockProof.a, 
      mockProof.b, 
      mockProof.c, 
      mockProof.pubSignals
    );
    
    await tx.wait();
    
    toast({
      title: "Sucesso!",
      description: `Voucher ZK ${tokenId} resgatado com ${amount} créditos.`,
    });

    return true;
  } catch (error) {
    console.error('Erro ao resgatar voucher ZK:', error);
    toast({
      title: "Erro",
      description: "Não foi possível resgatar o voucher ZK.",
      variant: "destructive",
    });
    return false;
  }
};

/**
 * Obtém o saldo de um voucher ZK
 */
export const getZKVoucherBalance = async (tokenId: number): Promise<number | null> => {
  if (LEAN_VOUCHER_ADDRESS === "0x1234567890123456789012345678901234567890") {
    // Modo demonstração
    const balance = Math.floor(Math.random() * 1000) + 100;
    return balance;
  }

  try {
    const contract = await getZKVoucherContract();
    if (!contract) return null;

    const balance = await contract.getBalance(tokenId);
    return Number(balance);
  } catch (error) {
    console.error('Erro ao obter saldo do voucher ZK:', error);
    return null;
  }
};

/**
 * Obtém o saldo de recompensas de um usuário
 */
export const getUserRewardsBalance = async (address: string): Promise<number | null> => {
  if (LEAN_VOUCHER_ADDRESS === "0x1234567890123456789012345678901234567890") {
    // Modo demonstração
    const rewards = Math.floor(Math.random() * 500) + 50;
    return rewards;
  }

  try {
    const contract = await getZKVoucherContract();
    if (!contract) return null;

    const rewards = await contract.getRewardsBalance(address);
    return Number(rewards);
  } catch (error) {
    console.error('Erro ao obter saldo de recompensas:', error);
    return null;
  }
};
