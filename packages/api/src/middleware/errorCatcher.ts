import type { NextApiRequest, NextApiResponse } from 'next';
import { sendErrorResponse } from '../errors/errorHandler';

/**
 * API route handler function type
 */
export type ApiHandler = (req: NextApiRequest, res: NextApiResponse) => Promise<void | NextApiResponse>;

/**
 * Wrap an API handler with error handling
 * 
 * Automatically catches errors and sends appropriate error responses
 * 
 * @param handler - API handler function
 * @returns Wrapped handler with error handling
 * 
 * @example
 * ```ts
 * const handler = withErrorHandling(async (req, res) => {
 *   methodGuard(req, ['GET']);
 *   const data = await getData();
 *   return successResponse(res, data);
 * });
 * 
 * export default handler;
 * ```
 */
export function withErrorHandling(handler: ApiHandler): ApiHandler {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    try {
      return await handler(req, res);
    } catch (error) {
      return sendErrorResponse(res, error);
    }
  };
}
