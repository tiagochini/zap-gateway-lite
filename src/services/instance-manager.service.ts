import { env } from '../config/env.js';
import { MockWhatsappService } from './mock-whatsapp.service.js';
import { WhatsappService } from './whatsapp.service.js';

export const instanceManager = env.mockMode ? new MockWhatsappService() : new WhatsappService();
