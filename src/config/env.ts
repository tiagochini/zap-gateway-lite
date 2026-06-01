import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  APP_KEY: z.string().min(1).default('dev-key'),
  APP_SECRET: z.string().min(1).default('dev-secret'),
  MOCK_MODE: z
    .string()
    .default('false')
    .transform((value) => value.toLowerCase() === 'true'),
  BASE_URL: z.string().url().default('http://localhost:3000'),
  SESSIONS_PATH: z.string().min(1).default('./storage/sessions'),
});

const parsedEnv = envSchema.parse(process.env);

export const env = {
  port: parsedEnv.PORT,
  appKey: parsedEnv.APP_KEY,
  appSecret: parsedEnv.APP_SECRET,
  mockMode: parsedEnv.MOCK_MODE,
  baseUrl: parsedEnv.BASE_URL,
  sessionsPath: path.resolve(parsedEnv.SESSIONS_PATH),
};
