
export interface StakeInfo {
  tokenId: number;
  timestamp: number;
  owner: string;
  reward: number;
}

export interface StakingStats {
  totalStaked: number;
  userStakedCount: number;
  totalRewards: number;
  rewardRate: number;
  tokenBalance?: number; // Saldo do token de recompensa
}

export interface NFTStakingContract {
  stake: (tokenId: number) => Promise<any>;
  unstake: (tokenId: number) => Promise<any>;
  claimRewards: (tokenId: number) => Promise<any>;
  calculateReward: (tokenId: number) => Promise<bigint>;
  getStakedTokens: (owner: string) => Promise<bigint[]>;
  getTotalRewards: (owner: string) => Promise<bigint>;
  stakes: (tokenId: number) => Promise<[bigint, bigint, string, bigint]>;
  isStaked: (tokenId: number) => Promise<boolean>;
  totalStaked: () => Promise<bigint>;
  rewardRate: () => Promise<bigint>;
  getStakeInfo: (tokenId: number) => Promise<[string, bigint, bigint, bigint]>;
}
