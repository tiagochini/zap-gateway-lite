import request from 'supertest';
import type { Express } from 'express';
import { beforeAll, describe, expect, it } from 'vitest';

let app: Express;

const authHeaders = {
  'X-App-Key': 'dev-key',
  'X-App-Secret': 'dev-secret',
};

beforeAll(async () => {
  process.env.APP_KEY = 'dev-key';
  process.env.APP_SECRET = 'dev-secret';
  process.env.MOCK_MODE = 'true';
  process.env.BASE_URL = 'http://localhost:3000';
  process.env.SESSIONS_PATH = './storage/test-sessions';

  app = (await import('../app.js')).app;
});

describe('zap-gateway-lite API', () => {
  it('responds health without authentication', async () => {
    const response = await request(app).get('/health').expect(200);

    expect(response.body).toEqual({
      success: true,
      message: 'zap-gateway-lite online',
    });
  });

  it('rejects private routes without valid credentials', async () => {
    const response = await request(app).post('/instances/dev-os/start').expect(401);

    expect(response.body).toEqual({
      success: false,
      message: 'Credenciais invalidas',
    });
  });

  it('rejects invalid instance names with standardized JSON', async () => {
    const response = await request(app)
      .post('/instances/dev.os/start')
      .set(authHeaders)
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('Nome da instancia');
  });

  it('starts a mock instance and returns connected status', async () => {
    const response = await request(app)
      .post('/instances/dev-os/start')
      .set(authHeaders)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      instance: 'dev-os',
      status: 'connected',
    });
  });

  it('returns connected message when QR Code is requested for a connected mock instance', async () => {
    await request(app).post('/instances/dev-os/start').set(authHeaders).expect(200);

    const response = await request(app)
      .get('/instances/dev-os/qrcode')
      .set(authHeaders)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      instance: 'dev-os',
      status: 'connected',
      message: 'Instancia ja conectada',
    });
  });

  it('returns instance status', async () => {
    await request(app).post('/instances/dev-marketplace/start').set(authHeaders).expect(200);

    const response = await request(app)
      .get('/instances/dev-marketplace/status')
      .set(authHeaders)
      .expect(200);

    expect(response.body.success).toBe(true);
    expect(response.body.instance).toBe('dev-marketplace');
    expect(response.body.status).toBe('connected');
    expect(response.body.lastConnectionAt).toEqual(expect.any(String));
  });

  it('sends text in mock mode and normalizes phone', async () => {
    const response = await request(app)
      .post('/instances/teste-cliente/send-text')
      .set(authHeaders)
      .send({
        phone: '(66) 99999-9999',
        message: 'Teste de envio',
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      instance: 'teste-cliente',
      phone: '66999999999',
      type: 'text',
      message: 'Mensagem enviada com sucesso',
    });
  });

  it('sends PDF in mock mode without downloading the file', async () => {
    const response = await request(app)
      .post('/instances/teste-cliente/send-pdf')
      .set(authHeaders)
      .send({
        phone: '5566999999999',
        fileUrl: 'https://example.com/os-123.pdf',
        fileName: 'OS-123.pdf',
        caption: 'Segue a OS em PDF.',
      })
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      instance: 'teste-cliente',
      phone: '5566999999999',
      type: 'document',
      fileName: 'OS-123.pdf',
      message: 'PDF enviado com sucesso',
    });
  });

  it('returns validation errors as standardized JSON', async () => {
    const response = await request(app)
      .post('/instances/dev-os/send-text')
      .set(authHeaders)
      .send({
        phone: '123',
        message: '',
      })
      .expect(400);

    expect(response.body.success).toBe(false);
    expect(response.body.message).toContain('Mensagem e obrigatoria');
  });

  it('logs out an instance', async () => {
    await request(app).post('/instances/dev-os/start').set(authHeaders).expect(200);

    const response = await request(app)
      .post('/instances/dev-os/logout')
      .set(authHeaders)
      .expect(200);

    expect(response.body).toEqual({
      success: true,
      instance: 'dev-os',
      message: 'Instancia desconectada',
    });
  });
});
