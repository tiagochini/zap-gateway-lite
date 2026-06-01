import type { WASocket } from '@whiskeysockets/baileys';

export type InstanceStatus = 'idle' | 'starting' | 'qr' | 'connected' | 'disconnected' | 'error';

export interface InstanceState {
  name: string;
  status: InstanceStatus;
  socket?: WASocket;
  qr?: string;
  qrBase64?: string;
  lastConnectionAt?: string;
  lastError?: string;
}

export interface SendTextPayload {
  phone: string;
  message: string;
}

export interface SendPdfPayload {
  phone: string;
  fileUrl: string;
  fileName: string;
  caption?: string;
}
