import fs from 'fs/promises';
import path from 'path';
import { MysteryBoxData, UserInventory, DatabaseManager } from '../types';

export class JSONDatabaseManager implements DatabaseManager {
  private dataPath: string;
  private data: MysteryBoxData | null = null;

  constructor(dataPath: string = './data/mystery-box-data.json') {
    this.dataPath = dataPath;
  }

  async getData(): Promise<MysteryBoxData> {
    if (this.data) {
      return this.data;
    }

    try {
      const fileContent = await fs.readFile(this.dataPath, 'utf8');
      this.data = JSON.parse(fileContent);
    } catch (error) {
      // If file doesn't exist or is corrupted, create new data
      this.data = {
        boxes: {},
        inventory: {}
      };
      await this.saveData(this.data);
    }

    return this.data!;
  }

  async saveData(data: MysteryBoxData): Promise<void> {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.dataPath);
      await fs.mkdir(dir, { recursive: true });
      
      await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2));
      this.data = data;
    } catch (error) {
      console.error('Failed to save data:', error);
      throw error;
    }
  }

  async getUserInventory(userId: string): Promise<UserInventory> {
    const data = await this.getData();
    
    if (!data.inventory[userId]) {
      data.inventory[userId] = {
        userId,
        points: 0,
        baht: 0,
        items: [],
        mysteryBoxes: 0,
        rewardHistory: []
      };
      await this.saveData(data);
    }

    return data.inventory[userId];
  }

  async updateUserInventory(userId: string, inventory: UserInventory): Promise<void> {
    const data = await this.getData();
    data.inventory[userId] = inventory;
    await this.saveData(data);
  }

  async addMysteryBoxes(userId: string, count: number): Promise<void> {
    const data = await this.getData();
    
    // Update boxes count
    if (!data.boxes[userId]) {
      data.boxes[userId] = 0;
    }
    data.boxes[userId] += count;

    // Update inventory
    const inventory = await this.getUserInventory(userId);
    inventory.mysteryBoxes += count;
    
    await this.updateUserInventory(userId, inventory);
  }

  async removeMysteryBox(userId: string): Promise<boolean> {
    const data = await this.getData();
    
    if (!data.boxes[userId] || data.boxes[userId] <= 0) {
      return false;
    }

    data.boxes[userId] -= 1;
    
    const inventory = await this.getUserInventory(userId);
    inventory.mysteryBoxes = Math.max(0, inventory.mysteryBoxes - 1);
    
    await this.updateUserInventory(userId, inventory);
    return true;
  }
}
