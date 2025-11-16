import { Test, TestingModule } from '@nestjs/testing';
import { EncryptionService } from './encryption.service';

describe('EncryptionService', () => {
  let service: EncryptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [EncryptionService],
    }).compile();

    service = module.get<EncryptionService>(EncryptionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateAesKey', () => {
    it('should generate a 64-character hex string', () => {
      const key = service.generateAesKey();
      expect(key).toHaveLength(64);
      expect(key).toMatch(/^[0-9a-f]+$/);
    });

    it('should generate different keys on each call', () => {
      const key1 = service.generateAesKey();
      const key2 = service.generateAesKey();
      expect(key1).not.toBe(key2);
    });
  });

  describe('encryptWithAes and decryptWithAes', () => {
    it('should encrypt and decrypt data correctly', () => {
      const originalData = 'Hello, World!';
      const key = service.generateAesKey();

      const encrypted = service.encryptWithAes(originalData, key);
      expect(encrypted).not.toBe(originalData);
      expect(encrypted).toContain(':');

      const decrypted = service.decryptWithAes(encrypted, key);
      expect(decrypted).toBe(originalData);
    });

    it('should handle empty strings', () => {
      const originalData = '';
      const key = service.generateAesKey();

      const encrypted = service.encryptWithAes(originalData, key);
      const decrypted = service.decryptWithAes(encrypted, key);
      expect(decrypted).toBe(originalData);
    });

    it('should handle long strings (up to 2000 characters)', () => {
      const originalData = 'A'.repeat(2000);
      const key = service.generateAesKey();

      const encrypted = service.encryptWithAes(originalData, key);
      const decrypted = service.decryptWithAes(encrypted, key);
      expect(decrypted).toBe(originalData);
    });

    it('should handle special characters', () => {
      const originalData = '!@#$%^&*()_+-=[]{}|;:\'",.<>?/~`';
      const key = service.generateAesKey();

      const encrypted = service.encryptWithAes(originalData, key);
      const decrypted = service.decryptWithAes(encrypted, key);
      expect(decrypted).toBe(originalData);
    });
  });

  describe('encryptWithRsaPrivateKey and decryptWithRsaPublicKey', () => {
    it('should encrypt with private key and decrypt with public key', () => {
      const originalData = 'test-data';

      const encrypted = service.encryptWithRsaPrivateKey(originalData);
      expect(encrypted).not.toBe(originalData);

      const decrypted = service.decryptWithRsaPublicKey(encrypted);
      expect(decrypted).toBe(originalData);
    });

    it('should handle AES key encryption/decryption', () => {
      const aesKey = service.generateAesKey();

      const encrypted = service.encryptWithRsaPrivateKey(aesKey);
      const decrypted = service.decryptWithRsaPublicKey(encrypted);
      expect(decrypted).toBe(aesKey);
    });
  });

  describe('encrypt', () => {
    it('should return data1 and data2', () => {
      const payload = 'Test payload';
      const result = service.encrypt(payload);

      expect(result).toHaveProperty('data1');
      expect(result).toHaveProperty('data2');
      expect(typeof result.data1).toBe('string');
      expect(typeof result.data2).toBe('string');
      expect(result.data1.length).toBeGreaterThan(0);
      expect(result.data2.length).toBeGreaterThan(0);
    });

    it('should encrypt the same payload differently each time', () => {
      const payload = 'Test payload';
      const result1 = service.encrypt(payload);
      const result2 = service.encrypt(payload);

      // data1 should be different (different AES keys)
      expect(result1.data1).not.toBe(result2.data1);
      // data2 should be different (different IVs)
      expect(result1.data2).not.toBe(result2.data2);
    });
  });

  describe('decrypt', () => {
    it('should decrypt encrypted data correctly', () => {
      const originalPayload = 'Secret message';
      const { data1, data2 } = service.encrypt(originalPayload);

      const decrypted = service.decrypt(data1, data2);
      expect(decrypted).toBe(originalPayload);
    });

    it('should handle empty payload', () => {
      const originalPayload = '';
      const { data1, data2 } = service.encrypt(originalPayload);

      const decrypted = service.decrypt(data1, data2);
      expect(decrypted).toBe(originalPayload);
    });

    it('should handle long payloads', () => {
      const originalPayload = 'X'.repeat(2000);
      const { data1, data2 } = service.encrypt(originalPayload);

      const decrypted = service.decrypt(data1, data2);
      expect(decrypted).toBe(originalPayload);
    });

    it('should handle JSON strings', () => {
      const originalPayload = JSON.stringify({
        name: 'John',
        age: 30,
        email: 'john@example.com',
      });
      const { data1, data2 } = service.encrypt(originalPayload);

      const decrypted = service.decrypt(data1, data2);
      expect(decrypted).toBe(originalPayload);
      expect(JSON.parse(decrypted)).toEqual(JSON.parse(originalPayload));
    });
  });

  describe('full encryption/decryption cycle', () => {
    it('should successfully encrypt and decrypt various payloads', () => {
      const testCases = [
        'Simple text',
        'Text with numbers 123456',
        'Special chars: !@#$%^&*()',
        '{"json": "data", "number": 42}',
        'Multi\nLine\nText',
        'Unicode: 你好世界 🌍',
      ];

      testCases.forEach((payload) => {
        const encrypted = service.encrypt(payload);
        const decrypted = service.decrypt(encrypted.data1, encrypted.data2);
        expect(decrypted).toBe(payload);
      });
    });
  });
});
