import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';

export function errorMiddleware(
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  console.error(error);

  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: error.issues.map((issue) => issue.message).join('; '),
    });
    return;
  }

  const statusCode = 'statusCode' in error ? Number(error.statusCode) : 500;

  res.status(Number.isInteger(statusCode) && statusCode >= 400 ? statusCode : 500).json({
    success: false,
    message: error.message || 'Erro interno do servidor',
  });
}
