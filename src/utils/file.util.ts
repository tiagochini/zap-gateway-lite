import axios from 'axios';

import { HttpError } from './http-error.js';

export async function downloadPdfFromUrl(fileUrl: string): Promise<Buffer> {
  const response = await axios
    .get<ArrayBuffer>(fileUrl, {
      responseType: 'arraybuffer',
      timeout: 30000,
      maxContentLength: 25 * 1024 * 1024,
      validateStatus: (status) => status >= 200 && status < 300,
    })
    .catch((error: unknown) => {
      if (axios.isAxiosError(error)) {
        const status = error.response?.status;
        throw new HttpError(
          400,
          status
            ? `PDF inacessivel pela URL informada. Status HTTP: ${status}`
            : `PDF inacessivel pela URL informada: ${error.message}`,
        );
      }

      throw error;
    });

  const contentTypeHeader = response.headers['content-type'];
  const contentType = typeof contentTypeHeader === 'string' ? contentTypeHeader : undefined;

  if (contentType && !contentType.toLowerCase().includes('application/pdf')) {
    throw new HttpError(400, `URL informada nao retornou PDF. Content-Type recebido: ${contentType}`);
  }

  return Buffer.from(response.data);
}
