import type { NextFunction, Request, Response } from 'express';

import { env } from '../config/env.js';

export function authMiddleware(req: Request, res: Response, next: NextFunction): void {
  const appKey = req.header('X-App-Key');
  const appSecret = req.header('X-App-Secret');

  if (appKey !== env.appKey || appSecret !== env.appSecret) {
    res.status(401).json({
      success: false,
      message: 'Credenciais invalidas',
    });
    return;
  }

  next();
}
