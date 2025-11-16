import { Injectable } from '@nestjs/common';
import { createCipheriv, createDecipheriv, randomBytes, publicDecrypt, privateEncrypt } from 'crypto';

@Injectable()
export class EncryptionService {
  private readonly privateKey: string;
  private readonly publicKey: string;

  constructor() {
    // อ่าน RSA keys จาก environment variables
    this.privateKey = process.env.RSA_PRIVATE_KEY?.replace(/\\n/g, '\n') || '';
    this.publicKey = process.env.RSA_PUBLIC_KEY?.replace(/\\n/g, '\n') || '';
    
    if (!this.privateKey || !this.publicKey) {
      throw new Error('RSA keys ไม่ได้ตั้งค่าใน environment variables');
    }
  }

  // สร้าง AES key แบบสุ่ม (256 bit)
  generateAesKey(): string {
    return randomBytes(32).toString('hex');
  }

  // เข้ารหัสข้อมูลด้วย AES-256
  encryptWithAes(data: string, key: string): string {
    const iv = randomBytes(16);
    const cipher = createCipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    // รูปแบบข้อมูล: iv:encryptedData
    return iv.toString('hex') + ':' + encrypted;
  }

  // ถอดรหัสข้อมูลด้วย AES-256
  decryptWithAes(encryptedData: string, key: string): string {
    const parts = encryptedData.split(':');
    const iv = Buffer.from(parts[0], 'hex');
    const encrypted = parts[1];
    const decipher = createDecipheriv('aes-256-cbc', Buffer.from(key, 'hex'), iv);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  }

  // เข้ารหัสด้วย private key (ใช้วิธี RSA signing)
  encryptWithRsaPrivateKey(data: string): string {
    const buffer = Buffer.from(data, 'utf8');
    const encrypted = privateEncrypt(
      {
        key: this.privateKey,
        padding: 1,
      },
      buffer,
    );
    return encrypted.toString('base64');
  }

  // ถอดรหัสด้วย public key
  decryptWithRsaPublicKey(encryptedData: string): string {
    const buffer = Buffer.from(encryptedData, 'base64');
    const decrypted = publicDecrypt(
      {
        key: this.publicKey,
        padding: 1,
      },
      buffer,
    );
    return decrypted.toString('utf8');
  }

  // ฟังก์ชันเข้ารหัสหลัก
  encrypt(payload: string): { data1: string; data2: string } {
    const aesKey = this.generateAesKey();
    const data2 = this.encryptWithAes(payload, aesKey);
    const data1 = this.encryptWithRsaPrivateKey(aesKey);
    return { data1, data2 };
  }

  // ฟังก์ชันถอดรหัสหลัก
  decrypt(data1: string, data2: string): string {
    const aesKey = this.decryptWithRsaPublicKey(data1);
    const payload = this.decryptWithAes(data2, aesKey);
    return payload;
  }
}
