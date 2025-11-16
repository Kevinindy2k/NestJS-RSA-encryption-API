import { Test, TestingModule } from '@nestjs/testing';
import { EncryptionController } from './encryption.controller';
import { EncryptionService } from './encryption.service';

describe('EncryptionController', () => {
  let controller: EncryptionController;
  let service: EncryptionService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EncryptionController],
      providers: [EncryptionService],
    }).compile();

    controller = module.get<EncryptionController>(EncryptionController);
    service = module.get<EncryptionService>(EncryptionService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('encryptData', () => {
    it('should return successful response with encrypted data', async () => {
      const payload = 'Test payload';
      const mockEncrypted = {
        data1: 'encrypted_key',
        data2: 'encrypted_data',
      };

      jest.spyOn(service, 'encrypt').mockReturnValue(mockEncrypted);

      const result = await controller.encryptData({ payload });

      expect(result.successful).toBe(true);
      expect(result.error_code).toBeNull();
      expect(result.data).toEqual(mockEncrypted);
      expect(service.encrypt).toHaveBeenCalledWith(payload);
    });

    it('should handle encryption errors gracefully', async () => {
      const payload = 'Test payload';

      jest.spyOn(service, 'encrypt').mockImplementation(() => {
        throw new Error('Encryption failed');
      });

      const result = await controller.encryptData({ payload });

      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('ENCRYPTION_ERROR');
      expect(result.data).toBeNull();
    });

    it('should encrypt valid payloads correctly', async () => {
      const payload = 'Hello, World!';

      const result = await controller.encryptData({ payload });

      expect(result.successful).toBe(true);
      expect(result.error_code).toBeNull();
      expect(result.data).toBeDefined();
      expect(result.data.data1).toBeDefined();
      expect(result.data.data2).toBeDefined();
      expect(typeof result.data.data1).toBe('string');
      expect(typeof result.data.data2).toBe('string');
    });

    it('should handle maximum length payload (2000 characters)', async () => {
      const payload = 'A'.repeat(2000);

      const result = await controller.encryptData({ payload });

      expect(result.successful).toBe(true);
      expect(result.data).toBeDefined();
    });

    it('should handle empty string payload', async () => {
      const payload = '';

      const result = await controller.encryptData({ payload });

      expect(result.successful).toBe(true);
      expect(result.data).toBeDefined();
    });
  });

  describe('decryptData', () => {
    it('should return successful response with decrypted payload', async () => {
      const data1 = 'encrypted_key';
      const data2 = 'encrypted_data';
      const mockDecrypted = 'Decrypted payload';

      jest.spyOn(service, 'decrypt').mockReturnValue(mockDecrypted);

      const result = await controller.decryptData({ data1, data2 });

      expect(result.successful).toBe(true);
      expect(result.error_code).toBeNull();
      expect(result.data).toEqual({ payload: mockDecrypted });
      expect(service.decrypt).toHaveBeenCalledWith(data1, data2);
    });

    it('should handle decryption errors gracefully', async () => {
      const data1 = 'invalid_key';
      const data2 = 'invalid_data';

      jest.spyOn(service, 'decrypt').mockImplementation(() => {
        throw new Error('Decryption failed');
      });

      const result = await controller.decryptData({ data1, data2 });

      expect(result.successful).toBe(false);
      expect(result.error_code).toBe('DECRYPTION_ERROR');
      expect(result.data).toBeNull();
    });

    it('should decrypt previously encrypted data', async () => {
      const originalPayload = 'Secret message';

      // First encrypt
      const encryptResult = await controller.encryptData({
        payload: originalPayload,
      });

      expect(encryptResult.successful).toBe(true);
      expect(encryptResult.data).toBeDefined();

      // Then decrypt
      const decryptResult = await controller.decryptData({
        data1: encryptResult.data.data1,
        data2: encryptResult.data.data2,
      });

      expect(decryptResult.successful).toBe(true);
      expect(decryptResult.data).toBeDefined();
      expect(decryptResult.data.payload).toBe(originalPayload);
    });
  });

  describe('full encrypt/decrypt workflow', () => {
    it('should successfully encrypt and decrypt data end-to-end', async () => {
      const testPayloads = [
        'Simple text',
        'Text with numbers 123456',
        'Special characters: !@#$%^&*()',
        JSON.stringify({ test: 'data', number: 42 }),
      ];

      for (const payload of testPayloads) {
        // Encrypt
        const encryptResponse = await controller.encryptData({ payload });
        expect(encryptResponse.successful).toBe(true);
        expect(encryptResponse.data).toBeDefined();

        // Decrypt
        const decryptResponse = await controller.decryptData({
          data1: encryptResponse.data.data1,
          data2: encryptResponse.data.data2,
        });
        expect(decryptResponse.successful).toBe(true);
        expect(decryptResponse.data.payload).toBe(payload);
      }
    });

    it('should handle long payloads in full workflow', async () => {
      const longPayload = 'X'.repeat(2000);

      const encryptResponse = await controller.encryptData({
        payload: longPayload,
      });
      expect(encryptResponse.successful).toBe(true);

      const decryptResponse = await controller.decryptData({
        data1: encryptResponse.data.data1,
        data2: encryptResponse.data.data2,
      });
      expect(decryptResponse.successful).toBe(true);
      expect(decryptResponse.data.payload).toBe(longPayload);
    });
  });
});
