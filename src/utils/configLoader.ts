import fs from 'fs/promises';
import path from 'path';
import { Reward, BotConfig } from '../types';

export class ConfigLoader {
  private configPath: string;
  private config: BotConfig | null = null;

  constructor(configPath: string = './src/config/rewards.json') {
    this.configPath = configPath;
  }

  async loadConfig(): Promise<BotConfig> {
    if (this.config) {
      return this.config;
    }

    try {
      const configContent = await fs.readFile(this.configPath, 'utf8');
      const parsedConfig = JSON.parse(configContent);
      
      // Validate config structure
      this.validateConfig(parsedConfig);
      
      this.config = {
        rewards: parsedConfig.rewards,
        teacherRoleId: process.env.TEACHER_ROLE_ID
      };

      return this.config;
    } catch (error) {
      console.error('Failed to load config:', error);
      
      // Return default config
      return this.getDefaultConfig();
    }
  }

  async reloadConfig(): Promise<BotConfig> {
    this.config = null;
    return await this.loadConfig();
  }

  private validateConfig(config: any): void {
    if (!config.rewards || !Array.isArray(config.rewards)) {
      throw new Error('Config must have a rewards array');
    }

    for (const reward of config.rewards) {
      if (!reward.type || !['points', 'baht', 'item'].includes(reward.type)) {
        throw new Error(`Invalid reward type: ${reward.type}`);
      }

      if (typeof reward.dropRate !== 'number' || reward.dropRate < 0 || reward.dropRate > 1) {
        throw new Error(`Invalid drop rate for ${reward.type}: ${reward.dropRate}`);
      }

      if (reward.type === 'points' || reward.type === 'baht') {
        if (typeof reward.min !== 'number' || typeof reward.max !== 'number') {
          throw new Error(`Invalid min/max values for ${reward.type}`);
        }
        if (reward.min > reward.max) {
          throw new Error(`Min value cannot be greater than max for ${reward.type}`);
        }
      }

      if (reward.type === 'item') {
        if (!reward.items || !Array.isArray(reward.items) || reward.items.length === 0) {
          throw new Error('Item rewards must have a non-empty items array');
        }
      }
    }

    // Check that drop rates sum to a reasonable value
    const totalDropRate = config.rewards.reduce((sum: number, reward: Reward) => sum + reward.dropRate, 0);
    if (totalDropRate <= 0) {
      throw new Error('Total drop rate must be greater than 0');
    }
  }

  private getDefaultConfig(): BotConfig {
    return {
      rewards: [
        {
          type: 'points',
          min: 10,
          max: 50,
          dropRate: 0.5
        },
        {
          type: 'baht',
          min: 5,
          max: 20,
          dropRate: 0.3
        },
        {
          type: 'item',
          items: [
            '📝 Premium Pen',
            '📚 Study Notebook',
            '⭐ Achievement Sticker'
          ],
          dropRate: 0.2
        }
      ],
      teacherRoleId: process.env.TEACHER_ROLE_ID
    };
  }

  async saveConfig(config: BotConfig): Promise<void> {
    try {
      this.validateConfig(config);
      
      const configToSave = {
        rewards: config.rewards
      };

      await fs.writeFile(this.configPath, JSON.stringify(configToSave, null, 2));
      this.config = config;
    } catch (error) {
      console.error('Failed to save config:', error);
      throw error;
    }
  }

  getConfig(): BotConfig | null {
    return this.config;
  }
}
