import { Request, Response, NextFunction } from 'express';

interface CustomError extends Error {
  statusCode?: number;
  code?: string;
}

/**
 * Global error handler middleware
 * Catches all errors and sends appropriate responses
 */
const errorHandler = (
  err: CustomError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Log error details
  console.error('╔════════════════════════════════════════╗');
  console.error('║          ERROR OCCURRED                ║');
  console.error('╚════════════════════════════════════════╝');
  console.error('Path:', req.method, req.path);
  console.error('Error:', err.message);
  if (process.env.NODE_ENV === 'development') {
    console.error('Stack:', err.stack);
  }
  console.error('════════════════════════════════════════');

  // Determine status code
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';

  // Handle specific error types
  if (err.message.includes('not found') || err.message.includes('access denied')) {
    statusCode = 404;
  }

  if (err.message.includes('unauthorized') || err.message.includes('authentication')) {
    statusCode = 401;
  }

  if (err.message.includes('forbidden') || err.message.includes('permission')) {
    statusCode = 403;
  }

  if (err.message.includes('validation') || err.message.includes('invalid')) {
    statusCode = 400;
  }

  // Don't expose internal error messages in production
  if (statusCode === 500 && process.env.NODE_ENV === 'production') {
    message = 'An unexpected error occurred. Please try again later.';
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    error: message,
    code: err.code,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
      details: err,
    }),
  });
};

export default errorHandler;
