import { Router } from 'express';

export const healthRoutes = Router();

healthRoutes.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'zap-gateway-lite online',
  });
});
