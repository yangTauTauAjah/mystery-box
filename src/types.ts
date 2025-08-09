export interface Reward {
  type: 'points' | 'baht' | 'item';
  min?: number;
  max?: number;
  items?: string[];
  dropRate: number;
}

export interface RewardResult {
  type: 'points' | 'baht' | 'item';
  amount?: number;
  item?: string;
}

export interface UserInventory {
  userId: string;
  points: number;
  baht: number;
  items: string[];
  mysteryBoxes: number;
  rewardHistory: RewardResult[];
}

export interface MysteryBoxData {
  boxes: Record<string, number>; // userId -> box count
  inventory: Record<string, UserInventory>;
}

export interface QRCodeData {
  id: string;
  boxCount: number;
  isUsed: boolean;
  createdAt: Date;
  usedBy?: string;
  usedAt?: Date;
}

export interface BotConfig {
  rewards: Reward[];
  teacherRoleId?: string;
}

export interface DatabaseManager {
  getData(): Promise<MysteryBoxData>;
  saveData(data: MysteryBoxData): Promise<void>;
  getUserInventory(userId: string): Promise<UserInventory>;
  updateUserInventory(userId: string, inventory: UserInventory): Promise<void>;
  addMysteryBoxes(userId: string, count: number): Promise<void>;
}
