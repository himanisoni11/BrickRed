import type {
  GetServerSidePropsContext,
  NextApiRequest,
  NextApiResponse,
} from 'next';
import { getServerSession } from 'next-auth/next';
import type { NextAuthOptions } from 'next-auth';

/**
 * Get the current session on the server side
 * 
 * Wrapper around NextAuth's getServerSession that accepts the auth options.
 * 
 * @param req - Next.js request object
 * @param res - Next.js response object
 * @param authOptions - NextAuth configuration options
 * @returns Session object or null if not authenticated
 * 
 * @example
 * ```ts
 * import { getSession } from '@saas-monorepo/auth';
 * import { getAuthOptions } from './nextAuth';
 * 
 * export default async function handler(req, res) {
 *   const session = await getSession(req, res, getAuthOptions(req, res));
 *   if (!session) {
 *     return res.status(401).json({ error: 'Unauthorized' });
 *   }
 *   // Use session.user ...
 * }
 * ```
 */
export async function getSession(
  req: NextApiRequest | GetServerSidePropsContext['req'],
  res: NextApiResponse | GetServerSidePropsContext['res'],
  authOptions: NextAuthOptions
) {
  return await getServerSession(req, res, authOptions);
}

/**
 * Get the session token cookie name based on environment
 * 
 * @param useSecureCookie - Whether to use secure cookie prefix (__Secure-)
 * @returns Cookie name for the session token
 * 
 * @example
 * ```ts
 * const cookieName = getSessionTokenCookieName(true);
 * // Returns: '__Secure-next-auth.session-token'
 * 
 * const cookieName = getSessionTokenCookieName(false);
 * // Returns: 'next-auth.session-token'
 * ```
 */
export function getSessionTokenCookieName(useSecureCookie: boolean): string {
  return (useSecureCookie ? '__Secure-' : '') + 'next-auth.session-token';
}

/**
 * Session configuration constants
 */
export const SESSION_MAX_AGE = 30 * 24 * 60 * 60; // 30 days in seconds
