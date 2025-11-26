import micromatch from 'micromatch';
import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Configuration for authentication middleware
 */
export interface AuthMiddlewareConfig {
  /**
   * Routes that don't require authentication
   * Supports glob patterns (e.g., '/api/external/**')
   */
  unauthenticatedRoutes: string[];
  
  /**
   * Session strategy: 'jwt' or 'database'
   */
  sessionStrategy: 'jwt' | 'database';
  
  /**
   * NextAuth secret for JWT verification
   */
  nextAuthSecret: string;
  
  /**
   * Base URL of the application
   */
  appUrl: string;
}

/**
 * Create an authentication middleware function for Next.js
 * 
 * This middleware protects routes by checking for authenticated sessions.
 * It supports both JWT and database session strategies.
 * 
 * @param config - Middleware configuration
 * @returns Next.js middleware function
 * 
 * @example
 * ```ts
 * // middleware.ts
 * import { createAuthMiddleware } from '@saas-monorepo/auth';
 * 
 * export default createAuthMiddleware({
 *   unauthenticatedRoutes: [
 *     '/api/auth/**',
 *     '/auth/**',
 *     '/api/external/**',
 *   ],
 *   sessionStrategy: 'jwt',
 *   nextAuthSecret: process.env.NEXTAUTH_SECRET!,
 *   appUrl: process.env.NEXT_PUBLIC_APP_URL!,
 * });
 * 
 * export const config = {
 *   matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
 * };
 * ```
 */
export function createAuthMiddleware(config: AuthMiddlewareConfig) {
  return async function middleware(req: NextRequest) {
    const { pathname } = req.nextUrl;

    // Bypass routes that don't require authentication
    if (micromatch.isMatch(pathname, config.unauthenticatedRoutes)) {
      return NextResponse.next();
    }

    const redirectUrl = new URL('/auth/login', req.url);
    redirectUrl.searchParams.set('callbackUrl', encodeURI(req.url));

    // JWT strategy
    if (config.sessionStrategy === 'jwt') {
      const token = await getToken({
        req,
        secret: config.nextAuthSecret,
      });

      if (!token) {
        return NextResponse.redirect(redirectUrl);
      }
    }
    // Database strategy
    else if (config.sessionStrategy === 'database') {
      const url = new URL('/api/auth/session', req.url);

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          cookie: req.headers.get('cookie') || '',
        },
      });

      const session = await response.json();

      if (!session.user) {
        return NextResponse.redirect(redirectUrl);
      }
    }

    // All good, let the request through
    return NextResponse.next();
  };
}
