import type { Role } from '@saas-monorepo/database';
import type { DefaultSession } from 'next-auth';

/**
 * Extend the NextAuth Session type to include additional user properties
 */
declare module 'next-auth' {
  /**
   * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
   */
  interface Session {
    user: DefaultSession['user'] & {
      id: string;
      roles?: { teamId: string; role: Role }[];
    };
  }

  /**
   * Profile extension for SAML/SSO providers
   */
  interface Profile {
    requested?: {
      tenant: string;
    };
    roles?: string[];
    groups?: string[];
  }
}

/**
 * Type exports for convenient usage
 */
export type { Session, User, Account, Profile } from 'next-auth';
export type { NextAuthOptions } from 'next-auth';
