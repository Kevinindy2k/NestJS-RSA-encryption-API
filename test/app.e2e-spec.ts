import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from './../src/app.module';

describe('EncryptionController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  describe('/get-encrypt-data (POST)', () => {
    it('should encrypt data successfully', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: 'Test message' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBeNull();
          expect(res.body.data).toBeDefined();
          expect(res.body.data.data1).toBeDefined();
          expect(res.body.data.data2).toBeDefined();
        });
    });

    it('should reject payload without required field', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({})
        .expect(400);
    });

    it('should reject payload exceeding 2000 characters', () => {
      const longPayload = 'A'.repeat(2001);
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: longPayload })
        .expect(400);
    });

    it('should accept empty string payload', () => {
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: '' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
        });
    });

    it('should accept payload at maximum length (2000 characters)', () => {
      const maxPayload = 'X'.repeat(2000);
      return request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: maxPayload })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
        });
    });
  });

  describe('/get-decrypt-data (POST)', () => {
    it('should decrypt data successfully', async () => {
      // First encrypt
      const encryptRes = await request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload: 'Secret message' });

      const { data1, data2 } = encryptRes.body.data;

      // Then decrypt
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1, data2 })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(true);
          expect(res.body.error_code).toBeNull();
          expect(res.body.data).toBeDefined();
          expect(res.body.data.payload).toBe('Secret message');
        });
    });

    it('should reject request without data1', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data2: 'some_data' })
        .expect(400);
    });

    it('should reject request without data2', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1: 'some_data' })
        .expect(400);
    });

    it('should handle invalid encrypted data gracefully', () => {
      return request(app.getHttpServer())
        .post('/get-decrypt-data')
        .send({ data1: 'invalid_data', data2: 'invalid_data' })
        .expect(201)
        .expect((res) => {
          expect(res.body.successful).toBe(false);
          expect(res.body.error_code).toBe('DECRYPTION_ERROR');
          expect(res.body.data).toBeNull();
        });
    });
  });

  describe('Full encryption/decryption flow (e2e)', () => {
    it('should handle complete workflow with various payloads', async () => {
      const testPayloads = [
        'Simple text',
        'Text with numbers 123456',
        'Special characters: !@#$%^&*()',
        '{"json": "data", "number": 42}',
        'Unicode: 你好世界 🌍',
      ];

      for (const payload of testPayloads) {
        // Encrypt
        const encryptRes = await request(app.getHttpServer())
          .post('/get-encrypt-data')
          .send({ payload });

        expect(encryptRes.status).toBe(201);
        expect(encryptRes.body.successful).toBe(true);

        const { data1, data2 } = encryptRes.body.data;

        // Decrypt
        const decryptRes = await request(app.getHttpServer())
          .post('/get-decrypt-data')
          .send({ data1, data2 });

        expect(decryptRes.status).toBe(201);
        expect(decryptRes.body.successful).toBe(true);
        expect(decryptRes.body.data.payload).toBe(payload);
      }
    });

    it('should produce different encrypted data for same payload', async () => {
      const payload = 'Test message';

      const res1 = await request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload });

      const res2 = await request(app.getHttpServer())
        .post('/get-encrypt-data')
        .send({ payload });

      expect(res1.body.data.data1).not.toBe(res2.body.data.data1);
      expect(res1.body.data.data2).not.toBe(res2.body.data.data2);
    });
  });
});
