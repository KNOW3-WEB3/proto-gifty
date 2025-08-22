import { ethers } from 'ethers';
import type { NFTStakingContract, StakeInfo, StakingStats } from '@/types/staking';

const STAKING_CONTRACT_ABI = [
  "function stake(uint256 tokenId) external",
  "function unstake(uint256 tokenId) external", 
  "function claimRewards(uint256 tokenId) external",
  "function calculateReward(uint256 tokenId) public view returns (uint256)",
  "function getStakedTokens(address owner) external view returns (uint256[])",
  "function getTotalRewards(address owner) external view returns (uint256)",
  "function stakes(uint256 tokenId) public view returns (uint256 tokenId, uint256 timestamp, address owner, uint256 lastRewardClaim)",
  "function isStaked(uint256 tokenId) public view returns (bool)",
  "function totalStaked() public view returns (uint256)",
  "function rewardRate() public view returns (uint256)",
  "function getStakeInfo(uint256 tokenId) external view returns (address owner, uint256 timestamp, uint256 lastRewardClaim, uint256 pendingReward)",
  "event TokenStaked(address indexed owner, uint256 indexed tokenId, uint256 timestamp)",
  "event TokenUnstaked(address indexed owner, uint256 indexed tokenId, uint256 reward)",
  "event RewardsClaimed(address indexed owner, uint256 indexed tokenId, uint256 reward)"
];

const ERC20_ABI = [
  "function balanceOf(address owner) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
  "function name() view returns (string)"
];

// Endereços dos contratos (atualize após deploy)
const STAKING_CONTRACT_ADDRESS = "0x0000000000000000000000000000000000000000";
const REWARD_TOKEN_ADDRESS = "0x0000000000000000000000000000000000000000";

// Mock data para demonstração
const mockStakedNFTs: { [address: string]: StakeInfo[] } = {};
const mockAvailableNFTs = [
  { tokenId: 1001, name: "CryptoKitty #1001", image: "https://api.dicebear.com/7.x/shapes/svg?seed=1001" },
  { tokenId: 1002, name: "CryptoKitty #1002", image: "https://api.dicebear.com/7.x/shapes/svg?seed=1002" },
  { tokenId: 1003, name: "CryptoKitty #1003", image: "https://api.dicebear.com/7.x/shapes/svg?seed=1003" },
];

let totalStakedGlobal = 42; // Mock valor global

const isContractDeployed = () => {
  return STAKING_CONTRACT_ADDRESS !== "0x0000000000000000000000000000000000000000";
};

export const getStakingContract = async (): Promise<NFTStakingContract> => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  const contract = new ethers.Contract(
    STAKING_CONTRACT_ADDRESS,
    STAKING_CONTRACT_ABI,
    signer
  );

  return contract as unknown as NFTStakingContract;
};

export const getRewardTokenContract = async () => {
  if (!window.ethereum) {
    throw new Error("MetaMask não está instalado");
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  
  return new ethers.Contract(REWARD_TOKEN_ADDRESS, ERC20_ABI, signer);
};

export const getRewardTokenBalance = async (userAddress: string): Promise<number> => {
  if (!isContractDeployed()) {
    // Simulação para demonstração
    return Math.random() * 1000;
  }

  try {
    const rewardToken = await getRewardTokenContract();
    const balance = await rewardToken.balanceOf(userAddress);
    const decimals = await rewardToken.decimals();
    return Number(ethers.formatUnits(balance, decimals));
  } catch (error) {
    console.error("Erro ao buscar saldo do token de recompensa:", error);
    return 0;
  }
};

export const stakeNFT = async (tokenId: number): Promise<void> => {
  if (!isContractDeployed()) {
    // Simulação para demonstração
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    
    if (!mockStakedNFTs[address]) {
      mockStakedNFTs[address] = [];
    }
    
    const newStake: StakeInfo = {
      tokenId,
      timestamp: Math.floor(Date.now() / 1000),
      owner: address,
      reward: 0
    };
    
    mockStakedNFTs[address].push(newStake);
    totalStakedGlobal++;
    
    console.log(`NFT ${tokenId} staked successfully (simulação)`);
    return;
  }

  try {
    const contract = await getStakingContract();
    const tx = await contract.stake(tokenId);
    await tx.wait();
    console.log(`NFT ${tokenId} staked successfully`);
  } catch (error) {
    console.error("Erro ao fazer stake do NFT:", error);
    throw error;
  }
};

export const unstakeNFT = async (tokenId: number): Promise<void> => {
  if (!isContractDeployed()) {
    // Simulação para demonstração
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    
    if (mockStakedNFTs[address]) {
      mockStakedNFTs[address] = mockStakedNFTs[address].filter(stake => stake.tokenId !== tokenId);
      totalStakedGlobal--;
    }
    
    console.log(`NFT ${tokenId} unstaked successfully (simulação)`);
    return;
  }

  try {
    const contract = await getStakingContract();
    const tx = await contract.unstake(tokenId);
    await tx.wait();
    console.log(`NFT ${tokenId} unstaked successfully`);
  } catch (error) {
    console.error("Erro ao fazer unstake do NFT:", error);
    throw error;
  }
};

export const claimStakingRewards = async (tokenId: number): Promise<void> => {
  if (!isContractDeployed()) {
    // Simulação para demonstração
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    
    if (mockStakedNFTs[address]) {
      const stake = mockStakedNFTs[address].find(s => s.tokenId === tokenId);
      if (stake) {
        stake.timestamp = Math.floor(Date.now() / 1000); // Reset timestamp
        stake.reward = 0; // Reset reward
      }
    }
    
    console.log(`Rewards claimed for NFT ${tokenId} (simulação)`);
    return;
  }

  try {
    const contract = await getStakingContract();
    const tx = await contract.claimRewards(tokenId);
    await tx.wait();
    console.log(`Rewards claimed for NFT ${tokenId}`);
  } catch (error) {
    console.error("Erro ao reivindicar recompensas:", error);
    throw error;
  }
};

export const getStakedNFTs = async (userAddress: string): Promise<StakeInfo[]> => {
  if (!isContractDeployed()) {
    // Simulação para demonstração
    const stakedNFTs = mockStakedNFTs[userAddress] || [];
    
    // Calcular recompensas baseado no tempo
    return stakedNFTs.map(stake => {
      const now = Math.floor(Date.now() / 1000);
      const timeStaked = now - stake.timestamp;
      const rewardRate = 0.0001157; // ~0.01 ETH por dia
      const reward = timeStaked * rewardRate;
      
      return {
        ...stake,
        reward: reward
      };
    });
  }

  try {
    const contract = await getStakingContract();
    const stakedTokenIds = await contract.getStakedTokens(userAddress);
    
    const stakeInfos: StakeInfo[] = [];
    
    for (const tokenId of stakedTokenIds) {
      const [owner, timestamp, lastRewardClaim, pendingReward] = await contract.getStakeInfo(Number(tokenId));
      
      stakeInfos.push({
        tokenId: Number(tokenId),
        timestamp: Number(timestamp),
        owner: owner,
        reward: Number(ethers.formatEther(pendingReward))
      });
    }
    
    return stakeInfos;
  } catch (error) {
    console.error("Erro ao buscar NFTs staked:", error);
    throw error;
  }
};

export const getStakingStats = async (userAddress: string): Promise<StakingStats> => {
  if (!isContractDeployed()) {
    // Simulação para demonstração
    const userStakedNFTs = await getStakedNFTs(userAddress);
    const totalRewards = userStakedNFTs.reduce((sum, stake) => sum + stake.reward, 0);
    
    return {
      totalStaked: totalStakedGlobal,
      userStakedCount: userStakedNFTs.length,
      totalRewards: totalRewards,
      rewardRate: 0.1 // 0.1 ETH por dia
    };
  }

  try {
    const contract = await getStakingContract();
    
    const [totalStaked, userStakedTokens, totalRewards, rewardRate, tokenBalance] = await Promise.all([
      contract.totalStaked(),
      contract.getStakedTokens(userAddress),
      contract.getTotalRewards(userAddress),
      contract.rewardRate(),
      getRewardTokenBalance(userAddress)
    ]);
    
    return {
      totalStaked: Number(totalStaked),
      userStakedCount: userStakedTokens.length,
      totalRewards: Number(ethers.formatEther(totalRewards)),
      rewardRate: Number(ethers.formatEther(rewardRate)) * 86400, // Por dia
      tokenBalance: tokenBalance
    };
  } catch (error) {
    console.error("Erro ao buscar estatísticas de staking:", error);
    throw error;
  }
};

export const getAvailableNFTs = async (userAddress: string): Promise<typeof mockAvailableNFTs> => {
  // Simula NFTs disponíveis para stake
  return mockAvailableNFTs;
};
