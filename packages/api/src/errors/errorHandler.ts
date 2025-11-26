import type { NextApiResponse } from 'next';
import { ApiError, isApiError } from './ApiError';

/**
 * Standard error response format
 */
export interface ErrorResponse {
  error: {
    message: string;
    statusCode: number;
    details?: Record<string, any>;
  };
}

/**
 * Format error for API response
 * 
 * Handles ApiError instances and generic errors
 * 
 * @param error - Error to format
 * @returns Formatted error response
 * 
 * @example
 * ```ts
 * try {
 *   // ... code
 * } catch (error) {
 *   return res.status(500).json(formatError(error));
 * }
 * ```
 */
export function formatError(error: unknown): ErrorResponse {
  if (isApiError(error)) {
    return error.toJSON();
  }

  if (error instanceof Error) {
    return {
      error: {
        message: error.message || 'Something went wrong',
        statusCode: 500,
      },
    };
  }

  return {
    error: {
      message: 'An unknown error occurred',
      statusCode: 500,
    },
  };
}

/**
 * Send error response to client
 * 
 * @param res - Next.js response object
 * @param error - Error to send
 * 
 * @example
 * ```ts
 * export default async function handler(req, res) {
 *   try {
 *     // ... code
 *   } catch (error) {
 *     return sendErrorResponse(res, error);
 *   }
 * }
 * ```
 */
export function sendErrorResponse(res: NextApiResponse, error: unknown) {
  const formattedError = formatError(error);
  return res.status(formattedError.error.statusCode).json(formattedError);
}
