import type { NextApiRequest } from 'next';
import { ApiError, ErrorCode } from '../errors';

/**
 * Allowed HTTP methods
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'HEAD' | 'OPTIONS';

/**
 * Guard middleware to ensure only specified HTTP methods are allowed
 * 
 * Throws ApiError if method is not allowed
 * 
 * @param req - Next.js request object
 * @param allowedMethods - Array of allowed HTTP methods
 * @throws ApiError with 405 status if method not allowed
 * 
 * @example
 * ```ts
 * export default async function handler(req, res) {
 *   methodGuard(req, ['GET', 'POST']);
 *   
 *   if (req.method === 'GET') {
 *     // Handle GET
 *   }
 *   if (req.method === 'POST') {
 *     // Handle POST
 *   }
 * }
 * ```
 */
export function methodGuard(req: NextApiRequest, allowedMethods: HttpMethod[]): void {
  if (!req.method || !allowedMethods.includes(req.method as HttpMethod)) {
    throw new ApiError(
      ErrorCode.METHOD_NOT_ALLOWED,
      `Method ${req.method} not allowed. Allowed methods: ${allowedMethods.join(', ')}`
    );
  }
}

/**
 * Ensure request method is GET
 */
export function ensureGET(req: NextApiRequest): void {
  methodGuard(req, ['GET']);
}

/**
 * Ensure request method is POST
 */
export function ensurePOST(req: NextApiRequest): void {
  methodGuard(req, ['POST']);
}

/**
 * Ensure request method is PUT or PATCH
 */
export function ensureUpdate(req: NextApiRequest): void {
  methodGuard(req, ['PUT', 'PATCH']);
}

/**
 * Ensure request method is DELETE
 */
export function ensureDELETE(req: NextApiRequest): void {
  methodGuard(req, ['DELETE']);
}
