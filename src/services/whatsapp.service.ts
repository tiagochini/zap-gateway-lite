import path from 'node:path';
import { Boom } from '@hapi/boom';
import {
  DisconnectReason,
  fetchLatestBaileysVersion,
  makeWASocket,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';
import Pino from 'pino';

import { env } from '../config/env.js';
import type { InstanceState, SendPdfPayload, SendTextPayload } from '../types/instance.types.js';
import { downloadPdfFromUrl } from '../utils/file.util.js';
import { HttpError } from '../utils/http-error.js';
import { normalizePhoneToJid } from '../utils/phone.util.js';
import { generateQrCodeBase64 } from '../utils/qrcode.util.js';

export class WhatsappService {
  private readonly instances = new Map<string, InstanceState>();
  private readonly logger = Pino({ level: 'silent' });

  async start(instance: string): Promise<InstanceState> {
    const current = this.getOrCreate(instance);

    if (current.socket && ['starting', 'qr', 'connected'].includes(current.status)) {
      return current;
    }

    current.status = 'starting';
    current.lastError = undefined;
    current.qr = undefined;
    current.qrBase64 = undefined;

    const sessionPath = path.join(env.sessionsPath, instance);
    const { state, saveCreds } = await useMultiFileAuthState(sessionPath);
    const { version } = await fetchLatestBaileysVersion();

    const socket = makeWASocket({
      auth: state,
      version,
      logger: this.logger,
      printQRInTerminal: false,
    });

    current.socket = socket;

    socket.ev.on('creds.update', saveCreds);
    socket.ev.on('connection.update', async (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        current.qr = qr;
        current.qrBase64 = await generateQrCodeBase64(qr);
        current.status = 'qr';
        console.log(`[${instance}] QR Code generated`);
      }

      if (connection === 'open') {
        current.status = 'connected';
        current.lastConnectionAt = new Date().toISOString();
        current.lastError = undefined;
        current.qr = undefined;
        current.qrBase64 = undefined;
        console.log(`[${instance}] connected`);
      }

      if (connection === 'close') {
        const statusCode = (lastDisconnect?.error as Boom | undefined)?.output?.statusCode;
        current.socket = undefined;
        current.status = 'disconnected';
        current.lastError = lastDisconnect?.error?.message;
        console.log(`[${instance}] disconnected: ${current.lastError ?? 'unknown reason'}`);

        if (statusCode && statusCode !== DisconnectReason.loggedOut) {
          console.log(`[${instance}] connection closed. Start the instance again to reconnect.`);
        }
      }
    });

    console.log(`[${instance}] starting`);
    return current;
  }

  getQrCode(instance: string): InstanceState {
    return this.getOrCreate(instance);
  }

  getStatus(instance: string): InstanceState {
    return this.getOrCreate(instance);
  }

  async sendText(instance: string, payload: SendTextPayload): Promise<void> {
    const current = this.ensureConnected(instance);
    const jid = normalizePhoneToJid(payload.phone);

    await current.socket!.sendMessage(jid, {
      text: payload.message,
    });

    console.log(`[${instance}] text sent to ${payload.phone}`);
  }

  async sendPdf(instance: string, payload: SendPdfPayload): Promise<void> {
    const current = this.ensureConnected(instance);
    const jid = normalizePhoneToJid(payload.phone);
    const pdf = await downloadPdfFromUrl(payload.fileUrl);

    await current.socket!.sendMessage(jid, {
      document: pdf,
      mimetype: 'application/pdf',
      fileName: payload.fileName,
      caption: payload.caption,
    });

    console.log(`[${instance}] pdf sent to ${payload.phone}`);
  }

  async logout(instance: string): Promise<void> {
    const current = this.instances.get(instance);

    if (current?.socket) {
      await current.socket.logout();
      current.socket.end(undefined);
    }

    this.instances.delete(instance);
    console.log(`[${instance}] logged out`);
  }

  private getOrCreate(instance: string): InstanceState {
    const current = this.instances.get(instance);

    if (current) {
      return current;
    }

    const created: InstanceState = {
      name: instance,
      status: 'idle',
    };

    this.instances.set(instance, created);
    return created;
  }

  private ensureConnected(instance: string): InstanceState {
    const current = this.getOrCreate(instance);

    if (current.status !== 'connected' || !current.socket) {
      throw new HttpError(400, `Instancia ${instance} nao esta conectada`);
    }

    return current;
  }
}
