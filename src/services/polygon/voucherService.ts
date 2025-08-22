
import { ethers } from 'ethers';
import { toast } from '@/components/ui/use-toast';
import { getAmoyProvider } from './mumbaiProvider';

// ABI do contrato VoucherImplementation
const VOUCHER_ABI = [
  "function mint(address to, tuple(uint256 campaignId, uint256 value, uint256 expiryDate, address issuer, string metadata) data) external returns (uint256)",
  "function redeem(uint256 tokenId) external",
  "function isValid(uint256 tokenId) public view returns (bool)",
  "function transferVoucher(uint256 tokenId, address to) external"
];

// ABI do contrato CampaignManager
const CAMPAIGN_MANAGER_ABI = [
  "function createCampaign(tuple(string name, uint256 startTime, uint256 endTime, uint256 voucherValue, uint256 maxVouchers, string baseURI) config) external returns (uint256)",
  "function issueBatchVouchers(uint256 campaignId, address[] recipients) external"
];

// Endereços dos contratos (precisam ser preenchidos após o deploy)
const VOUCHER_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000"; // Substituir após deploy
const CAMPAIGN_MANAGER_ADDRESS = "0x0000000000000000000000000000000000000000"; // Substituir após deploy

/**
 * Obtém o contrato do VoucherImplementation
 */
export const getVoucherContract = async (): Promise<ethers.Contract | null> => {
  const provider = await getAmoyProvider();
  if (!provider) return null;

  try {
    const signer = await provider.getSigner();
    return new ethers.Contract(VOUCHER_CONTRACT_ADDRESS, VOUCHER_ABI, signer);
  } catch (error) {
    console.error('Erro ao obter contrato de voucher:', error);
    toast({
      title: "Erro",
      description: "Não foi possível conectar ao contrato de voucher.",
      variant: "destructive",
    });
    return null;
  }
};

/**
 * Obtém o contrato do CampaignManager
 */
export const getCampaignManagerContract = async (): Promise<ethers.Contract | null> => {
  const provider = await getAmoyProvider();
  if (!provider) return null;

  try {
    const signer = await provider.getSigner();
    return new ethers.Contract(CAMPAIGN_MANAGER_ADDRESS, CAMPAIGN_MANAGER_ABI, signer);
  } catch (error) {
    console.error('Erro ao obter contrato de gerenciamento de campanha:', error);
    toast({
      title: "Erro",
      description: "Não foi possível conectar ao contrato de gerenciamento de campanha.",
      variant: "destructive",
    });
    return null;
  }
};

/**
 * Cria uma nova campanha
 */
export const createCampaign = async (
  name: string,
  durationInDays: number,
  voucherValue: number,
  maxVouchers: number,
  baseURI: string
): Promise<number | null> => {
  const contract = await getCampaignManagerContract();
  if (!contract) return null;

  try {
    const now = Math.floor(Date.now() / 1000);
    const endTime = now + (durationInDays * 24 * 60 * 60); // Duração em segundos

    const campaignConfig = {
      name,
      startTime: now,
      endTime,
      voucherValue,
      maxVouchers,
      baseURI
    };

    const tx = await contract.createCampaign(campaignConfig);
    await tx.wait();

    toast({
      title: "Sucesso!",
      description: "Campanha criada com sucesso.",
    });

    // Retornar o ID da campanha (idealmente, deveria ser extraído do evento emitido)
    // Simplificação para este exemplo
    return Date.now();
  } catch (error) {
    console.error('Erro ao criar campanha:', error);
    toast({
      title: "Erro",
      description: "Não foi possível criar a campanha.",
      variant: "destructive",
    });
    return null;
  }
};

/**
 * Emite vouchers para uma lista de endereços
 */
export const issueVouchers = async (
  campaignId: number,
  recipients: string[]
): Promise<boolean> => {
  const contract = await getCampaignManagerContract();
  if (!contract) return false;

  try {
    const tx = await contract.issueBatchVouchers(campaignId, recipients);
    await tx.wait();

    toast({
      title: "Sucesso!",
      description: `${recipients.length} vouchers emitidos com sucesso.`,
    });

    return true;
  } catch (error) {
    console.error('Erro ao emitir vouchers:', error);
    toast({
      title: "Erro",
      description: "Não foi possível emitir os vouchers.",
      variant: "destructive",
    });
    return false;
  }
};

/**
 * Resgata um voucher
 */
export const redeemVoucher = async (tokenId: number): Promise<boolean> => {
  const contract = await getVoucherContract();
  if (!contract) return false;

  try {
    const tx = await contract.redeem(tokenId);
    await tx.wait();

    toast({
      title: "Sucesso!",
      description: "Voucher resgatado com sucesso.",
    });

    return true;
  } catch (error) {
    console.error('Erro ao resgatar voucher:', error);
    toast({
      title: "Erro",
      description: "Não foi possível resgatar o voucher.",
      variant: "destructive",
    });
    return false;
  }
};

/**
 * Transfere um voucher para outro endereço
 */
export const transferVoucher = async (tokenId: number, to: string): Promise<boolean> => {
  const contract = await getVoucherContract();
  if (!contract) return false;

  try {
    const tx = await contract.transferVoucher(tokenId, to);
    await tx.wait();

    toast({
      title: "Sucesso!",
      description: "Voucher transferido com sucesso.",
    });

    return true;
  } catch (error) {
    console.error('Erro ao transferir voucher:', error);
    toast({
      title: "Erro",
      description: "Não foi possível transferir o voucher.",
      variant: "destructive",
    });
    return false;
  }
};
