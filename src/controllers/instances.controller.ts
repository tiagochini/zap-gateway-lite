import type { Request, Response } from 'express';

import { instanceManager } from '../services/instance-manager.service.js';
import { sendPdfSchema, sendTextSchema } from '../schemas/instances.schema.js';
import { normalizePhone } from '../utils/phone.util.js';

export async function startInstance(req: Request, res: Response): Promise<void> {
  const instance = getInstanceParam(req);
  const state = await instanceManager.start(instance);

  res.json({
    success: true,
    instance,
    status: state.status,
  });
}

export function getQrCode(req: Request, res: Response): void {
  const instance = getInstanceParam(req);
  const state = instanceManager.getQrCode(instance);

  if (state.status === 'connected') {
    res.json({
      success: true,
      instance,
      status: 'connected',
      message: 'Instancia ja conectada',
    });
    return;
  }

  if (!state.qr || !state.qrBase64) {
    res.status(404).json({
      success: false,
      instance,
      status: state.status,
      message: 'QR Code ainda nao disponivel. Inicie a instancia e tente novamente.',
    });
    return;
  }

  res.json({
    success: true,
    instance,
    qrcode: state.qr,
    qrcode_base64: state.qrBase64,
  });
}

export function getStatus(req: Request, res: Response): void {
  const instance = getInstanceParam(req);
  const state = instanceManager.getStatus(instance);

  res.json({
    success: true,
    instance,
    status: state.status,
    lastConnectionAt: state.lastConnectionAt,
    lastError: state.lastError,
  });
}

export async function sendText(req: Request, res: Response): Promise<void> {
  const instance = getInstanceParam(req);
  const payload = sendTextSchema.parse(req.body);
  const phone = normalizePhone(payload.phone);

  await instanceManager.sendText(instance, {
    ...payload,
    phone,
  });

  res.json({
    success: true,
    instance,
    phone,
    type: 'text',
    message: 'Mensagem enviada com sucesso',
  });
}

export async function sendPdf(req: Request, res: Response): Promise<void> {
  const instance = getInstanceParam(req);
  const payload = sendPdfSchema.parse(req.body);
  const phone = normalizePhone(payload.phone);

  await instanceManager.sendPdf(instance, {
    ...payload,
    phone,
  });

  res.json({
    success: true,
    instance,
    phone,
    type: 'document',
    fileName: payload.fileName,
    message: 'PDF enviado com sucesso',
  });
}

export async function logoutInstance(req: Request, res: Response): Promise<void> {
  const instance = getInstanceParam(req);

  await instanceManager.logout(instance);

  res.json({
    success: true,
    instance,
    message: 'Instancia desconectada',
  });
}

function getInstanceParam(req: Request): string {
  const value = req.params.instance;
  return Array.isArray(value) ? value[0] : value;
}
