import { Request, Response, NextFunction } from 'express';

interface AppError extends Error {
  statusCode?: number;
  code?: string;
}

export const errorHandler = (
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  console.error('Error:', err.message);

  // OpenAI specific errors
  if (err.code === 'insufficient_quota') {
    return res.status(429).json({
      success: false,
      error: 'API quota exceeded. Please try again later.',
    });
  }

  if (err.code === 'invalid_api_key') {
    return res.status(401).json({
      success: false,
      error: 'AI service configuration error.',
    });
  }

  // Rate limit errors
  if (err.statusCode === 429) {
    return res.status(429).json({
      success: false,
      error: 'Too many requests. Please slow down.',
    });
  }

  // Validation errors
  if (err.statusCode === 400) {
    return res.status(400).json({
      success: false,
      error: err.message || 'Invalid request data.',
    });
  }

  // Default server error
  return res.status(500).json({
    success: false,
    error: 'An unexpected error occurred. Please try again.',
  });
};
