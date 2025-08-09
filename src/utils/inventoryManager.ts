import { UserInventory, RewardResult, DatabaseManager } from '../types';

export class InventoryManager {
  private database: DatabaseManager;

  constructor(database: DatabaseManager) {
    this.database = database;
  }

  async addReward(userId: string, reward: RewardResult): Promise<UserInventory> {
    const inventory = await this.database.getUserInventory(userId);

    // Add the reward to inventory
    switch (reward.type) {
      case 'points':
        inventory.points += reward.amount || 0;
        break;
      
      case 'baht':
        inventory.baht += reward.amount || 0;
        break;
      
      case 'item':
        if (reward.item) {
          inventory.items.push(reward.item);
        }
        break;
    }

    // Add to reward history
    inventory.rewardHistory.push(reward);

    // Save the updated inventory
    await this.database.updateUserInventory(userId, inventory);

    return inventory;
  }

  async getInventory(userId: string): Promise<UserInventory> {
    return await this.database.getUserInventory(userId);
  }

  async addMysteryBoxes(userId: string, count: number): Promise<void> {
    await this.database.addMysteryBoxes(userId, count);
  }

  async hasMysteryBox(userId: string): Promise<boolean> {
    const inventory = await this.database.getUserInventory(userId);
    return inventory.mysteryBoxes > 0;
  }

  async removeMysteryBox(userId: string): Promise<boolean> {
    const database = this.database as any;
    if (typeof database.removeMysteryBox === 'function') {
      return await database.removeMysteryBox(userId);
    }
    
    // Fallback implementation
    const inventory = await this.database.getUserInventory(userId);
    if (inventory.mysteryBoxes > 0) {
      inventory.mysteryBoxes -= 1;
      await this.database.updateUserInventory(userId, inventory);
      return true;
    }
    return false;
  }

  formatInventoryDisplay(inventory: UserInventory): string {
    let display = `**📦 ${inventory.userId}'s Inventory**\n\n`;
    
    display += `🎁 **Mystery Boxes:** ${inventory.mysteryBoxes}\n`;
    display += `⭐ **Points:** ${inventory.points}\n`;
    display += `💰 **Baht:** ${inventory.baht}\n\n`;

    if (inventory.items.length > 0) {
      display += `🎒 **Items:**\n`;
      const itemCounts = this.countItems(inventory.items);
      for (const [item, count] of Object.entries(itemCounts)) {
        display += `  • ${item} x${count}\n`;
      }
    } else {
      display += `🎒 **Items:** None\n`;
    }

    if (inventory.rewardHistory.length > 0) {
      display += `\n📊 **Total Rewards Earned:** ${inventory.rewardHistory.length}`;
    }

    return display;
  }

  private countItems(items: string[]): Record<string, number> {
    const counts: Record<string, number> = {};
    for (const item of items) {
      counts[item] = (counts[item] || 0) + 1;
    }
    return counts;
  }

  formatRewardDisplay(reward: RewardResult): string {
    switch (reward.type) {
      case 'points':
        return `⭐ **${reward.amount} Points!**`;
      case 'baht':
        return `💰 **${reward.amount} Baht!**`;
      case 'item':
        return `🎁 **${reward.item}!**`;
      default:
        return `🎉 **Mystery Reward!**`;
    }
  }
}
