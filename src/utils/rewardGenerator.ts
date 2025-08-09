import { Reward, RewardResult } from '../types';

export class RewardGenerator {
  private rewards: Reward[];

  constructor(rewards: Reward[]) {
    this.rewards = rewards;
  }

  generateReward(): RewardResult {
    // Calculate total weight
    const totalWeight = this.rewards.reduce((sum, reward) => sum + reward.dropRate, 0);
    
    // Generate random number
    let random = Math.random() * totalWeight;
    
    // Find the reward based on drop rate
    for (const reward of this.rewards) {
      random -= reward.dropRate;
      if (random <= 0) {
        return this.createRewardResult(reward);
      }
    }
    
    // Fallback to first reward if something goes wrong
    return this.createRewardResult(this.rewards[0]);
  }

  private createRewardResult(reward: Reward): RewardResult {
    switch (reward.type) {
      case 'points':
        return {
          type: 'points',
          amount: this.getRandomAmount(reward.min || 0, reward.max || 0)
        };
      
      case 'baht':
        return {
          type: 'baht',
          amount: this.getRandomAmount(reward.min || 0, reward.max || 0)
        };
      
      case 'item':
        return {
          type: 'item',
          item: this.getRandomItem(reward.items || [])
        };
      
      default:
        throw new Error(`Unknown reward type: ${reward.type}`);
    }
  }

  private getRandomAmount(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  private getRandomItem(items: string[]): string {
    if (items.length === 0) {
      return 'Mystery Item';
    }
    return items[Math.floor(Math.random() * items.length)];
  }

  updateRewards(newRewards: Reward[]): void {
    this.rewards = newRewards;
  }

  getRewards(): Reward[] {
    return [...this.rewards];
  }
}
