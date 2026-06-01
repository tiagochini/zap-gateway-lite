import { createServer, type Server } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { downloadPdfFromUrl } from '../utils/file.util.js';
import { normalizePhone, normalizePhoneToJid } from '../utils/phone.util.js';
import { generateQrCodeBase64 } from '../utils/qrcode.util.js';

let server: Server;
let baseUrl: string;

beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/document.pdf') {
      res.writeHead(200, { 'Content-Type': 'application/pdf' });
      res.end(Buffer.from('%PDF-1.4\n%zap-gateway-lite-test\n'));
      return;
    }

    if (req.url === '/not-pdf') {
      res.writeHead(200, { 'Content-Type': 'text/plain' });
      res.end('not a pdf');
      return;
    }

    res.writeHead(404);
    res.end();
  });

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const address = server.address();

  if (!address || typeof address === 'string') {
    throw new Error('Could not start test HTTP server');
  }

  baseUrl = `http://127.0.0.1:${address.port}`;
});

afterAll(async () => {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
});

describe('utility functions', () => {
  it('normalizes phone numbers to digits and WhatsApp JID', () => {
    expect(normalizePhone('(66) 99999-9999')).toBe('66999999999');
    expect(normalizePhoneToJid('+55 (66) 99999-9999')).toBe('5566999999999@s.whatsapp.net');
  });

  it('rejects invalid phone numbers', () => {
    expect(() => normalizePhone('123')).toThrow('Telefone invalido');
    expect(() => normalizePhoneToJid('abc')).toThrow('Telefone invalido');
  });

  it('generates QR Code as PNG data URL base64', async () => {
    const qrcodeBase64 = await generateQrCodeBase64('sample-qr-code');

    expect(qrcodeBase64).toMatch(/^data:image\/png;base64,/);
  });

  it('downloads PDF files as Buffer', async () => {
    const buffer = await downloadPdfFromUrl(`${baseUrl}/document.pdf`);

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.toString('utf8')).toContain('%PDF-1.4');
  });

  it('rejects URLs that do not return PDF content type', async () => {
    await expect(downloadPdfFromUrl(`${baseUrl}/not-pdf`)).rejects.toThrow(
      'URL informada nao retornou PDF',
    );
  });
});
