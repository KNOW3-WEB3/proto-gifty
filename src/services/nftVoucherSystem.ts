import { ethers, BrowserProvider, Contract, parseEther, ZeroAddress } from 'ethers';
import { toast } from '@/hooks/use-toast';
import { getAmoyProvider } from './polygon/mumbaiProvider';

// Endereços dos contratos - ATUALIZE APÓS DEPLOY
export const CONTRACT_ADDRESSES = {
  GIFT_CARD: "0x0000000000000000000000000000000000000000",
  VOUCHER: "0x0000000000000000000000000000000000000000", 
  ZK_VOUCHER: "0x0000000000000000000000000000000000000000",
  TBA_REGISTRY: "0x0000000000000000000000000000000000000000",
  NFT_STAKING: "0x0000000000000000000000000000000000000000",
  TRADING_CARD: "0x0000000000000000000000000000000000000000"
};

// ABIs básicos dos contratos
const GIFT_CARD_ABI = [
  "function mint(address to, uint256 value, string memory category, uint256 validity, string memory uri) external returns (uint256)",
  "function updateBalance(uint256 tokenId, uint256 newBalance) external",
  "function transfer(address to, uint256 tokenId) external payable",
  "function getCardInfo(uint256 tokenId) external view returns (tuple(uint256 valor, uint256 saldo, string categoria, uint256 validade, bool ativo))"
];

const VOUCHER_ABI = [
  "function mint(address to, tuple(uint256 campaignId, uint256 value, uint256 expiryDate, address issuer, string metadata) data) external returns (uint256)",
  "function redeem(uint256 tokenId) external",
  "function isValid(uint256 tokenId) public view returns (bool)"
];

const ZK_VOUCHER_ABI = [
  "function mint(address to, uint256 initialBalance, string memory uri) external payable returns (uint256)",
  "function redeem(uint256 tokenId, uint256[2] calldata a, uint256[2][2] calldata b, uint256[2] calldata c, uint256[] calldata pubSignals) external",
  "function getBalance(uint256 tokenId) external view returns (uint256)"
];

const TBA_ABI = [
  "function createAccount(address implementation, uint256 chainId, address tokenContract, uint256 tokenId, uint256 salt, bytes calldata initData) external returns (address)",
  "function account(address implementation, uint256 chainId, address tokenContract, uint256 tokenId, uint256 salt) external view returns (address)"
];

const STAKING_ABI = [
  "function stake(uint256 tokenId) external",
  "function unstake(uint256 tokenId) external",
  "function claimRewards() external",
  "function getStakedTokens(address user) external view returns (uint256[])"
];

const TRADING_CARD_ABI = [
  "function mint(address to, string memory uri, tuple(uint256 attack, uint256 defense, uint256 rarity, string element) stats) external returns (uint256)",
  "function battle(uint256 tokenId1, uint256 tokenId2) external returns (bool)",
  "function getCardStats(uint256 tokenId) external view returns (tuple(uint256 attack, uint256 defense, uint256 rarity, string element))"
];

export interface NFTVoucherSystemConfig {
  giftCards: boolean;
  vouchers: boolean;
  zkVouchers: boolean;
  tokenBoundAccounts: boolean;
  phygitalExperience: boolean;
  nftStaking: boolean;
  tradingCards: boolean;
}

/**
 * Sistema unificado de NFT Voucher com todas as funcionalidades
 */
export class NFTVoucherSystem {
  private provider: BrowserProvider | null = null;
  private signer: any = null;
  private contracts: { [key: string]: Contract } = {};
  
  constructor(private config: NFTVoucherSystemConfig) {}

  /**
   * Inicializa o sistema conectando aos contratos ativos
   */
  async initialize(): Promise<boolean> {
    try {
      this.provider = await getAmoyProvider();
      if (!this.provider) return false;

      this.signer = await this.provider.getSigner();
      
      // Conecta apenas aos contratos habilitados
      if (this.config.giftCards && CONTRACT_ADDRESSES.GIFT_CARD !== "0x0000000000000000000000000000000000000000") {
        this.contracts.giftCard = new Contract(CONTRACT_ADDRESSES.GIFT_CARD, GIFT_CARD_ABI, this.signer);
      }
      
      if (this.config.vouchers && CONTRACT_ADDRESSES.VOUCHER !== "0x0000000000000000000000000000000000000000") {
        this.contracts.voucher = new Contract(CONTRACT_ADDRESSES.VOUCHER, VOUCHER_ABI, this.signer);
      }
      
      if (this.config.zkVouchers && CONTRACT_ADDRESSES.ZK_VOUCHER !== "0x0000000000000000000000000000000000000000") {
        this.contracts.zkVoucher = new Contract(CONTRACT_ADDRESSES.ZK_VOUCHER, ZK_VOUCHER_ABI, this.signer);
      }
      
      if (this.config.tokenBoundAccounts && CONTRACT_ADDRESSES.TBA_REGISTRY !== "0x0000000000000000000000000000000000000000") {
        this.contracts.tbaRegistry = new Contract(CONTRACT_ADDRESSES.TBA_REGISTRY, TBA_ABI, this.signer);
      }
      
      if (this.config.nftStaking && CONTRACT_ADDRESSES.NFT_STAKING !== "0x0000000000000000000000000000000000000000") {
        this.contracts.staking = new Contract(CONTRACT_ADDRESSES.NFT_STAKING, STAKING_ABI, this.signer);
      }
      
      if (this.config.tradingCards && CONTRACT_ADDRESSES.TRADING_CARD !== "0x0000000000000000000000000000000000000000") {
        this.contracts.tradingCard = new Contract(CONTRACT_ADDRESSES.TRADING_CARD, TRADING_CARD_ABI, this.signer);
      }

      console.log('NFT Voucher System inicializado com contratos:', Object.keys(this.contracts));
      return true;
    } catch (error) {
      console.error('Erro ao inicializar NFT Voucher System:', error);
      return false;
    }
  }

  /**
   * Cria um Gift Card NFT
   */
  async createGiftCard(to: string, value: number, category: string, validity: number, uri: string): Promise<number | null> {
    if (!this.contracts.giftCard) {
      toast({ title: "Erro", description: "Contrato de Gift Card não disponível", variant: "destructive" });
      return null;
    }

    try {
      console.log('Criando Gift Card NFT...', { to, value, category, validity });
      
      const tx = await this.contracts.giftCard.mint(to, value, category, validity, uri);
      const receipt = await tx.wait();
      
      // Extrai tokenId do evento
      const mintEvent = receipt.logs.find((log: any) => {
        try {
          const parsed = this.contracts.giftCard!.interface.parseLog(log);
          return parsed?.name === 'Transfer' && parsed.args.from === ZeroAddress;
        } catch {
          return false;
        }
      });

      const tokenId = mintEvent ? Number(mintEvent.topics[3]) : null;
      
      toast({
        title: "Gift Card NFT Criado!",
        description: `Token #${tokenId} criado com sucesso`,
      });

      return tokenId;
    } catch (error) {
      console.error('Erro ao criar Gift Card:', error);
      toast({ title: "Erro", description: "Falha ao criar Gift Card NFT", variant: "destructive" });
      return null;
    }
  }

  /**
   * Cria um Voucher NFT tradicional
   */
  async createVoucher(to: string, campaignId: number, value: number, expiryDate: number, metadata: string): Promise<number | null> {
    if (!this.contracts.voucher) {
      toast({ title: "Erro", description: "Contrato de Voucher não disponível", variant: "destructive" });
      return null;
    }

    try {
      const issuer = await this.signer!.getAddress();
      const voucherData = { campaignId, value, expiryDate, issuer, metadata };
      
      const tx = await this.contracts.voucher.mint(to, voucherData);
      const receipt = await tx.wait();
      
      const tokenId = this.extractTokenIdFromReceipt(receipt, 'voucher');
      
      toast({
        title: "Voucher NFT Criado!",
        description: `Token #${tokenId} emitido para campanha ${campaignId}`,
      });

      return tokenId;
    } catch (error) {
      console.error('Erro ao criar Voucher:', error);
      toast({ title: "Erro", description: "Falha ao criar Voucher NFT", variant: "destructive" });
      return null;
    }
  }

  /**
   * Cria um ZK Voucher NFT
   */
  async createZKVoucher(to: string, initialBalance: number, uri: string): Promise<number | null> {
    if (!this.contracts.zkVoucher) {
      toast({ title: "Erro", description: "Contrato ZK Voucher não disponível", variant: "destructive" });
      return null;
    }

    try {
      const fee = parseEther((initialBalance * 0.004).toString());
      
      const tx = await this.contracts.zkVoucher.mint(to, initialBalance, uri, { value: fee });
      const receipt = await tx.wait();
      
      const tokenId = this.extractTokenIdFromReceipt(receipt, 'zkVoucher');
      
      toast({
        title: "ZK Voucher NFT Criado!",
        description: `Token #${tokenId} com privacidade ZK garantida`,
      });

      return tokenId;
    } catch (error) {
      console.error('Erro ao criar ZK Voucher:', error);
      toast({ title: "Erro", description: "Falha ao criar ZK Voucher NFT", variant: "destructive" });
      return null;
    }
  }

  /**
   * Cria uma Token Bound Account para um NFT
   */
  async createTokenBoundAccount(tokenContract: string, tokenId: number): Promise<string | null> {
    if (!this.contracts.tbaRegistry) {
      toast({ title: "Erro", description: "Registry TBA não disponível", variant: "destructive" });
      return null;
    }

    try {
      const implementation = "0x2d25602551487c3f3354dd80d76d54383a243358"; // ERC6551 Implementation
      const chainId = 80002; // Amoy
      const salt = 0;
      const initData = "0x";
      
      const tx = await this.contracts.tbaRegistry.createAccount(
        implementation, chainId, tokenContract, tokenId, salt, initData
      );
      await tx.wait();
      
      const accountAddress = await this.contracts.tbaRegistry.account(
        implementation, chainId, tokenContract, tokenId, salt
      );
      
      toast({
        title: "Token Bound Account Criada!",
        description: `TBA: ${accountAddress.substring(0, 10)}...`,
      });

      return accountAddress;
    } catch (error) {
      console.error('Erro ao criar TBA:', error);
      toast({ title: "Erro", description: "Falha ao criar Token Bound Account", variant: "destructive" });
      return null;
    }
  }

  /**
   * Faz stake de um NFT
   */
  async stakeNFT(tokenId: number): Promise<boolean> {
    if (!this.contracts.staking) {
      toast({ title: "Erro", description: "Contrato de Staking não disponível", variant: "destructive" });
      return false;
    }

    try {
      const tx = await this.contracts.staking.stake(tokenId);
      await tx.wait();
      
      toast({
        title: "NFT em Staking!",
        description: `Token #${tokenId} agora está gerando recompensas`,
      });

      return true;
    } catch (error) {
      console.error('Erro no staking:', error);
      toast({ title: "Erro", description: "Falha ao fazer stake do NFT", variant: "destructive" });
      return false;
    }
  }

  /**
   * Cria um Trading Card NFT
   */
  async createTradingCard(to: string, uri: string, stats: { attack: number, defense: number, rarity: number, element: string }): Promise<number | null> {
    if (!this.contracts.tradingCard) {
      toast({ title: "Erro", description: "Contrato Trading Card não disponível", variant: "destructive" });
      return null;
    }

    try {
      const tx = await this.contracts.tradingCard.mint(to, uri, stats);
      const receipt = await tx.wait();
      
      const tokenId = this.extractTokenIdFromReceipt(receipt, 'tradingCard');
      
      toast({
        title: "Trading Card NFT Criado!",
        description: `Carta #${tokenId} com ${stats.attack}/${stats.defense} de poder`,
      });

      return tokenId;
    } catch (error) {
      console.error('Erro ao criar Trading Card:', error);
      toast({ title: "Erro", description: "Falha ao criar Trading Card NFT", variant: "destructive" });
      return null;
    }
  }

  /**
   * Obtém informações de um gift card
   */
  async getGiftCardInfo(tokenId: number) {
    if (!this.contracts.giftCard) return null;
    
    try {
      return await this.contracts.giftCard.getCardInfo(tokenId);
    } catch (error) {
      console.error('Erro ao obter info do gift card:', error);
      return null;
    }
  }

  /**
   * Obtém NFTs em staking de um usuário
   */
  async getStakedNFTs(address: string): Promise<number[]> {
    if (!this.contracts.staking) return [];
    
    try {
      return await this.contracts.staking.getStakedTokens(address);
    } catch (error) {
      console.error('Erro ao obter NFTs em staking:', error);
      return [];
    }
  }

  /**
   * Extrai tokenId do receipt da transação
   */
  private extractTokenIdFromReceipt(receipt: any, contractType: string): number | null {
    try {
      const contract = this.contracts[contractType];
      if (!contract) return null;

      const transferEvent = receipt.logs.find((log: any) => {
        try {
          const parsed = contract.interface.parseLog(log);
          return parsed?.name === 'Transfer' && parsed.args.from === ZeroAddress;
        } catch {
          return false;
        }
      });

      return transferEvent ? Number(transferEvent.topics[3]) : null;
    } catch {
      return Math.floor(Math.random() * 10000) + 1; // Fallback
    }
  }

  /**
   * Verifica se todos os contratos estão deployados
   */
  isFullyDeployed(): boolean {
    const requiredContracts = Object.entries(this.config)
      .filter(([_, enabled]) => enabled)
      .map(([key, _]) => key);

    return requiredContracts.every(key => {
      const contractKey = key.toUpperCase().replace(/([A-Z])/g, '_$1').substring(1);
      return CONTRACT_ADDRESSES[contractKey as keyof typeof CONTRACT_ADDRESSES] !== "0x0000000000000000000000000000000000000000";
    });
  }

  /**
   * Obtém status do sistema
   */
  getSystemStatus() {
    return {
      initialized: Object.keys(this.contracts).length > 0,
      fullyDeployed: this.isFullyDeployed(),
      activeContracts: Object.keys(this.contracts),
      config: this.config
    };
  }
}

// Instância padrão do sistema com todas as funcionalidades ativas
export const nftVoucherSystem = new NFTVoucherSystem({
  giftCards: true,
  vouchers: true,
  zkVouchers: true,
  tokenBoundAccounts: true,
  phygitalExperience: true,
  nftStaking: true,
  tradingCards: true
});