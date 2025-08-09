import QRCode from 'qrcode';
import { QRCodeData } from '../types';
import fs from 'fs/promises';
import path from 'path';

export class QRCodeGenerator {
  private qrCodes: Map<string, QRCodeData> = new Map();
  private dataPath: string;

  constructor(dataPath: string = './data/qr-codes.json') {
    this.dataPath = dataPath;
    this.loadQRCodes();
  }

  async generateQRCode(boxCount: number = 1): Promise<{ id: string; url: string; buffer: Buffer }> {
    const id = this.generateUniqueId();
    const qrData: QRCodeData = {
      id,
      boxCount,
      isUsed: false,
      createdAt: new Date()
    };

    // Create redemption URL (you can customize this based on your setup)
    const redemptionUrl = `https://discord.com/channels/@me?qr=${id}`;
    
    try {
      // Generate QR code as buffer
      const qrBuffer = await QRCode.toBuffer(redemptionUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });

      // Store QR code data
      this.qrCodes.set(id, qrData);
      await this.saveQRCodes();

      return {
        id,
        url: redemptionUrl,
        buffer: qrBuffer
      };
    } catch (error) {
      console.error('Failed to generate QR code:', error);
      throw error;
    }
  }

  async generateMultipleQRCodes(count: number, boxCount: number = 1): Promise<Array<{ id: string; url: string; buffer: Buffer }>> {
    const qrCodes = [];
    
    for (let i = 0; i < count; i++) {
      const qr = await this.generateQRCode(boxCount);
      qrCodes.push(qr);
    }
    
    return qrCodes;
  }

  async redeemQRCode(id: string, userId: string): Promise<QRCodeData | null> {
    const qrData = this.qrCodes.get(id);
    
    if (!qrData) {
      return null;
    }

    if (qrData.isUsed) {
      return null;
    }

    // Mark as used
    qrData.isUsed = true;
    qrData.usedBy = userId;
    qrData.usedAt = new Date();

    this.qrCodes.set(id, qrData);
    await this.saveQRCodes();

    return qrData;
  }

  async isValidQRCode(id: string): Promise<boolean> {
    const qrData = this.qrCodes.get(id);
    return qrData !== undefined && !qrData.isUsed;
  }

  async getQRCodeData(id: string): Promise<QRCodeData | null> {
    return this.qrCodes.get(id) || null;
  }

  async getAllQRCodes(): Promise<QRCodeData[]> {
    return Array.from(this.qrCodes.values());
  }

  async getUnusedQRCodes(): Promise<QRCodeData[]> {
    return Array.from(this.qrCodes.values()).filter(qr => !qr.isUsed);
  }

  private generateUniqueId(): string {
    const timestamp = Date.now().toString(36);
    const randomPart = Math.random().toString(36).substring(2, 8);
    return `${timestamp}${randomPart}`;
  }

  private async loadQRCodes(): Promise<void> {
    try {
      const fileContent = await fs.readFile(this.dataPath, 'utf8');
      const data = JSON.parse(fileContent);
      
      this.qrCodes = new Map();
      for (const [id, qrData] of Object.entries(data)) {
        // Convert date strings back to Date objects
        const typedQrData = qrData as any;
        typedQrData.createdAt = new Date(typedQrData.createdAt);
        if (typedQrData.usedAt) {
          typedQrData.usedAt = new Date(typedQrData.usedAt);
        }
        this.qrCodes.set(id, typedQrData);
      }
    } catch (error) {
      // File doesn't exist or is corrupted, start with empty map
      this.qrCodes = new Map();
    }
  }

  private async saveQRCodes(): Promise<void> {
    try {
      // Ensure directory exists
      const dir = path.dirname(this.dataPath);
      await fs.mkdir(dir, { recursive: true });

      // Convert Map to Object for JSON serialization
      const data: Record<string, QRCodeData> = {};
      for (const [id, qrData] of this.qrCodes.entries()) {
        data[id] = qrData;
      }

      await fs.writeFile(this.dataPath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Failed to save QR codes:', error);
      throw error;
    }
  }

  async generateQRCodeImage(id: string): Promise<Buffer | null> {
    const qrData = this.qrCodes.get(id);
    if (!qrData) {
      return null;
    }

    const redemptionUrl = `https://discord.com/channels/@me?qr=${id}`;
    
    try {
      return await QRCode.toBuffer(redemptionUrl, {
        width: 300,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
    } catch (error) {
      console.error('Failed to generate QR code image:', error);
      return null;
    }
  }
}
