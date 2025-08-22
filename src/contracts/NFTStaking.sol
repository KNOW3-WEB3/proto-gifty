
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC721/IERC721.sol";
import "@openzeppelin/contracts/token/ERC721/IERC721Receiver.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

interface IStakingRewardToken {
    function mint(address to, uint256 amount) external;
}

contract NFTStaking is IERC721Receiver, Ownable, ReentrancyGuard {
    IERC721 public nftToken;
    IStakingRewardToken public rewardToken;
    
    struct Stake {
        uint256 tokenId;
        uint256 timestamp;
        address owner;
        uint256 lastRewardClaim;
    }
    
    // Mapping from token ID to stake
    mapping(uint256 => Stake) public stakes;
    
    // Mapping from owner to list of staked token IDs
    mapping(address => uint256[]) public stakedTokens;
    
    // Mapping to check if token is staked
    mapping(uint256 => bool) public isStaked;
    
    // Reward rate per second (em tokens ERC20)
    uint256 public rewardRate = 1157407407407407; // ~100 tokens por dia
    
    // Total staked tokens
    uint256 public totalStaked;
    
    // Minimum staking time before rewards can be claimed (1 hour)
    uint256 public constant MIN_STAKING_TIME = 1 hours;
    
    event TokenStaked(address indexed owner, uint256 indexed tokenId, uint256 timestamp);
    event TokenUnstaked(address indexed owner, uint256 indexed tokenId, uint256 reward);
    event RewardsClaimed(address indexed owner, uint256 indexed tokenId, uint256 reward);
    event RewardRateUpdated(uint256 oldRate, uint256 newRate);
    
    constructor(address _nftToken, address _rewardToken) Ownable(msg.sender) {
        nftToken = IERC721(_nftToken);
        rewardToken = IStakingRewardToken(_rewardToken);
    }
    
    function stake(uint256 tokenId) external nonReentrant {
        require(nftToken.ownerOf(tokenId) == msg.sender, "Not the owner of this token");
        require(!isStaked[tokenId], "Token is already staked");
        
        // Transfer NFT to this contract
        nftToken.safeTransferFrom(msg.sender, address(this), tokenId);
        
        // Create stake record
        stakes[tokenId] = Stake({
            tokenId: tokenId,
            timestamp: block.timestamp,
            owner: msg.sender,
            lastRewardClaim: block.timestamp
        });
        
        // Add to user's staked tokens
        stakedTokens[msg.sender].push(tokenId);
        
        // Mark as staked
        isStaked[tokenId] = true;
        totalStaked++;
        
        emit TokenStaked(msg.sender, tokenId, block.timestamp);
    }
    
    function unstake(uint256 tokenId) external nonReentrant {
        require(isStaked[tokenId], "Token is not staked");
        require(stakes[tokenId].owner == msg.sender, "Not the owner of this stake");
        
        // Calculate and mint rewards
        uint256 reward = calculateReward(tokenId);
        
        // Remove from user's staked tokens
        _removeFromStakedTokens(msg.sender, tokenId);
        
        // Clear stake record
        delete stakes[tokenId];
        isStaked[tokenId] = false;
        totalStaked--;
        
        // Transfer NFT back to owner
        nftToken.safeTransferFrom(address(this), msg.sender, tokenId);
        
        // Mint and send reward tokens if available
        if (reward > 0) {
            rewardToken.mint(msg.sender, reward);
        }
        
        emit TokenUnstaked(msg.sender, tokenId, reward);
    }
    
    function claimRewards(uint256 tokenId) external nonReentrant {
        require(isStaked[tokenId], "Token is not staked");
        require(stakes[tokenId].owner == msg.sender, "Not the owner of this stake");
        require(
            block.timestamp >= stakes[tokenId].lastRewardClaim + MIN_STAKING_TIME,
            "Must wait minimum staking time before claiming"
        );
        
        uint256 reward = calculateReward(tokenId);
        require(reward > 0, "No rewards to claim");
        
        // Update last reward claim timestamp
        stakes[tokenId].lastRewardClaim = block.timestamp;
        
        // Mint reward tokens
        rewardToken.mint(msg.sender, reward);
        
        emit RewardsClaimed(msg.sender, tokenId, reward);
    }
    
    function calculateReward(uint256 tokenId) public view returns (uint256) {
        if (!isStaked[tokenId]) {
            return 0;
        }
        
        Stake memory stakeInfo = stakes[tokenId];
        uint256 stakingTime = block.timestamp - stakeInfo.lastRewardClaim;
        
        // Minimum staking time check
        if (stakingTime < MIN_STAKING_TIME) {
            return 0;
        }
        
        return stakingTime * rewardRate;
    }
    
    function getStakedTokens(address owner) external view returns (uint256[] memory) {
        return stakedTokens[owner];
    }
    
    function getTotalRewards(address owner) external view returns (uint256) {
        uint256[] memory tokens = stakedTokens[owner];
        uint256 totalReward = 0;
        
        for (uint256 i = 0; i < tokens.length; i++) {
            totalReward += calculateReward(tokens[i]);
        }
        
        return totalReward;
    }
    
    function getStakeInfo(uint256 tokenId) external view returns (
        address owner,
        uint256 timestamp,
        uint256 lastRewardClaim,
        uint256 pendingReward
    ) {
        require(isStaked[tokenId], "Token is not staked");
        
        Stake memory stakeInfo = stakes[tokenId];
        return (
            stakeInfo.owner,
            stakeInfo.timestamp,
            stakeInfo.lastRewardClaim,
            calculateReward(tokenId)
        );
    }
    
    function _removeFromStakedTokens(address owner, uint256 tokenId) internal {
        uint256[] storage tokens = stakedTokens[owner];
        for (uint256 i = 0; i < tokens.length; i++) {
            if (tokens[i] == tokenId) {
                tokens[i] = tokens[tokens.length - 1];
                tokens.pop();
                break;
            }
        }
    }
    
    function setRewardRate(uint256 _rewardRate) external onlyOwner {
        uint256 oldRate = rewardRate;
        rewardRate = _rewardRate;
        emit RewardRateUpdated(oldRate, _rewardRate);
    }
    
    function setRewardToken(address _rewardToken) external onlyOwner {
        rewardToken = IStakingRewardToken(_rewardToken);
    }
    
    function emergencyWithdrawNFT(uint256 tokenId) external onlyOwner {
        require(isStaked[tokenId], "Token is not staked");
        
        address owner = stakes[tokenId].owner;
        
        // Remove from user's staked tokens
        _removeFromStakedTokens(owner, tokenId);
        
        // Clear stake record
        delete stakes[tokenId];
        isStaked[tokenId] = false;
        totalStaked--;
        
        // Transfer NFT back to original owner
        nftToken.safeTransferFrom(address(this), owner, tokenId);
    }
    
    function onERC721Received(
        address,
        address,
        uint256,
        bytes calldata
    ) external pure override returns (bytes4) {
        return IERC721Receiver.onERC721Received.selector;
    }
}
