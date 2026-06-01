import { HttpError } from './http-error.js';

export function normalizePhoneToJid(phone: string): string {
  const digits = phone.replace(/\D/g, '');

  if (digits.length < 10) {
    throw new HttpError(400, 'Telefone invalido. Informe pelo menos 10 digitos.');
  }

  return `${digits}@s.whatsapp.net`;
}

export function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');

  if (digits.length < 10) {
    throw new HttpError(400, 'Telefone invalido. Informe pelo menos 10 digitos.');
  }

  return digits;
}
