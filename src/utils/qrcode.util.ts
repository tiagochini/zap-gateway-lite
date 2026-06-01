import QRCode from 'qrcode';

export function generateQrCodeBase64(qr: string): Promise<string> {
  return QRCode.toDataURL(qr);
}
