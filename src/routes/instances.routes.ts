import { Router } from 'express';

import {
  getQrCode,
  getStatus,
  logoutInstance,
  sendPdf,
  sendText,
  startInstance,
} from '../controllers/instances.controller.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { instanceNameSchema } from '../schemas/instances.schema.js';

export const instancesRoutes = Router();

instancesRoutes.use(authMiddleware);

instancesRoutes.param('instance', (req, _res, next, value) => {
  try {
    req.params.instance = instanceNameSchema.parse(value);
    next();
  } catch (error) {
    next(error);
  }
});

instancesRoutes.post('/:instance/start', async (req, res, next) => {
  try {
    await startInstance(req, res);
  } catch (error) {
    next(error);
  }
});

instancesRoutes.get('/:instance/qrcode', (req, res, next) => {
  try {
    getQrCode(req, res);
  } catch (error) {
    next(error);
  }
});

instancesRoutes.get('/:instance/status', (req, res, next) => {
  try {
    getStatus(req, res);
  } catch (error) {
    next(error);
  }
});

instancesRoutes.post('/:instance/send-text', async (req, res, next) => {
  try {
    await sendText(req, res);
  } catch (error) {
    next(error);
  }
});

instancesRoutes.post('/:instance/send-pdf', async (req, res, next) => {
  try {
    await sendPdf(req, res);
  } catch (error) {
    next(error);
  }
});

instancesRoutes.post('/:instance/logout', async (req, res, next) => {
  try {
    await logoutInstance(req, res);
  } catch (error) {
    next(error);
  }
});
