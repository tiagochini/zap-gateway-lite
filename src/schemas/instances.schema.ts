import { z } from 'zod';

export const instanceNameSchema = z
  .string()
  .min(1, 'Nome da instancia e obrigatorio')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Nome da instancia deve conter apenas letras, numeros, _ ou -');

export const sendTextSchema = z.object({
  phone: z.string().min(10, 'Telefone e obrigatorio'),
  message: z.string().min(1, 'Mensagem e obrigatoria').max(4096, 'Mensagem muito longa'),
});

export const sendPdfSchema = z.object({
  phone: z.string().min(10, 'Telefone e obrigatorio'),
  fileUrl: z.string().url('URL do PDF invalida'),
  fileName: z.string().min(1, 'Nome do arquivo e obrigatorio'),
  caption: z.string().max(1024, 'Legenda muito longa').optional(),
});
