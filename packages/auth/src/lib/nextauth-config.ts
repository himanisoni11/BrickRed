import type {
  NextApiRequest,
  NextApiResponse,
  GetServerSidePropsContext,
} from 'next';
import { NextAuthOptions, Account, Profile, User } from 'next-auth';
import BoxyHQSAMLProvider from 'next-auth/providers/boxyhq-saml';
import CredentialsProvider from 'next-auth/providers/credentials';
import EmailProvider from 'next-auth/providers/email';
import GitHubProvider from 'next-auth/providers/github';
import GoogleProvider from 'next-auth/providers/google';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import type { Provider } from 'next-auth/providers/index';
import { setCookie, getCookie } from 'cookies-next';
import { encode, decode } from 'next-auth/jwt';
import { randomUUID } from 'crypto';
import type { Role, User as PrismaUser } from '@saas-monorepo/database';
import { prisma } from '@saas-monorepo/database';
import { verifyPassword } from './password';
import { validateRecaptcha, type RecaptchaConfig } from './recaptcha';
import {
  incrementLoginAttempts,
  clearLoginAttempts,
  exceededLoginAttemptsThreshold,
  type AccountLockConfig,
  type UpdateUserFn,
} from './account-lock';
import { isAuthProviderEnabled, type AUTH_PROVIDER } from './providers';
import { getSessionTokenCookieName, SESSION_MAX_AGE } from './session';

/**
 * Model functions that need to be provided by the consuming application
 * These are dependency-injected since they're app-specific
 */
export interface NextAuthModelFunctions {
  getUser: (key: { id: string } | { email: string }) => Promise<PrismaUser | null>;
  createUser: (data: {
    name: string;
    firstName?: string;
    lastName?: string;
    email: string;
    password?: string;
    emailVerified?: Date | null;
  }) => Promise<PrismaUser>;
  updateUser: UpdateUserFn;
  getAccount: (key: { userId: string }) => Promise<any>;
  getTeam: (key: { id: string } | { slug: string }) => Promise<any>;
  addTeamMember: (
    teamId: string,
    userId: string,
    role: any,
    teamRoleId: string
  ) => Promise<any>;
  createAdminRole?: (teamId: string) => Promise<any>;
}

/**
 * Email utilities that need to be provided by the consuming application
 */
export interface NextAuthEmailFunctions {
  isEmailAllowed: (email: string) => boolean;
  sendMagicLink: (email: string, url: string) => Promise<void>;
}

/**
 * Environment configuration for NextAuth
 */
export interface NextAuthEnvConfig {
  appUrl: string;
  authProviders: string; // Comma-separated list
  nextAuth: {
    secret: string;
    sessionStrategy: 'jwt' | 'database';
  };
  github?: {
    clientId: string;
    clientSecret: string;
  };
  google?: {
    clientId: string;
    clientSecret: string;
  };
  jackson?: {
    selfHosted: boolean;
    externalUrl: string;
    url: string;
  };
  smtp?: {
    host: string;
    port: number;
    user: string;
    password: string;
    from: string;
  };
  recaptcha: RecaptchaConfig;
  confirmEmail: boolean;
  maxLoginAttempts: number;
  groupPrefix?: string;
}

/**
 * Optional notification handlers
 */
export interface NextAuthNotificationHandlers {
  onNewUser?: (user: User, team?: any) => void | Promise<void>;
  forceConsume?: (response: Response) => void | Promise<void>;
  maxLengthPolicies?: {
    name: number;
  };
}

/**
 * Complete configuration for getAuthOptions
 */
export interface GetAuthOptionsConfig {
  env: NextAuthEnvConfig;
  models: NextAuthModelFunctions;
  email: NextAuthEmailFunctions;
  notifications?: NextAuthNotificationHandlers;
}

/**
 * Create the NextAuth configuration
 * 
 * This is a factory function that creates NextAuth options with dependency injection.
 * All app-specific dependencies (database models, email functions, etc.) are passed as parameters.
 * 
 * @param req - Next.js request object
 * @param res - Next.js response object
 * @param config - Complete configuration including models, email utilities, and environment
 * @returns NextAuth configuration options
 * 
 * @example
 * ```ts
 * // apps/ppe/lib/nextAuth.ts
 * import { getAuthOptions } from '@saas-monorepo/auth';
 * import { getUser, createUser, updateUser } from 'models/user';
 * import { isEmailAllowed } from '@/lib/email/utils';
 * import { sendMagicLink } from '@/lib/email/sendMagicLink';
 * import env from '@/lib/env';
 * 
 * export const getAuthOptionsForApp = (req, res) => {
 *   return getAuthOptions(req, res, {
 *     env,
 *     models: { getUser, createUser, updateUser, ... },
 *     email: { isEmailAllowed, sendMagicLink },
 *   });
 * };
 * ```
 */
export function getAuthOptions(
  req: NextApiRequest | GetServerSidePropsContext['req'],
  res: NextApiResponse | GetServerSidePropsContext['res'],
  config: GetAuthOptionsConfig
): NextAuthOptions {
  const { env, models, email, notifications } = config;
  
  const adapter = PrismaAdapter(prisma);
  const providers: Provider[] = [];
  const useSecureCookie = env.appUrl.startsWith('https://');
  const sessionTokenCookieName = getSessionTokenCookieName(useSecureCookie);

  const accountLockConfig: AccountLockConfig = {
    maxLoginAttempts: env.maxLoginAttempts,
  };

  // Credentials Provider
  if (isAuthProviderEnabled('credentials', env.authProviders)) {
    providers.push(
      CredentialsProvider({
        id: 'credentials',
        credentials: {
          email: { type: 'email' },
          password: { type: 'password' },
          recaptchaToken: { type: 'text' },
        },
        async authorize(credentials) {
          if (!credentials) {
            throw new Error('no-credentials');
          }

          const { email, password, recaptchaToken } = credentials;

          await validateRecaptcha(recaptchaToken, env.recaptcha);

          if (!email || !password) {
            return null;
          }

          const user = await models.getUser({ email });

          if (!user) {
            throw new Error('invalid-credentials');
          }

          if (exceededLoginAttemptsThreshold(user, accountLockConfig)) {
            throw new Error('exceeded-login-attempts');
          }

          if (env.confirmEmail && !user.emailVerified) {
            throw new Error('confirm-your-email');
          }

          const hasValidPassword = await verifyPassword(
            password,
            user?.password as string
          );

          if (!hasValidPassword) {
            const updatedUser = await incrementLoginAttempts(
              user,
              models.updateUser,
              accountLockConfig
            );

            if (exceededLoginAttemptsThreshold(updatedUser, accountLockConfig)) {
              throw new Error('exceeded-login-attempts');
            }

            throw new Error('invalid-credentials');
          }

          await clearLoginAttempts(user, models.updateUser);

          return {
            id: user.id,
            name: user.name,
            email: user.email,
          };
        },
      })
    );
  }

  // GitHub Provider
  if (isAuthProviderEnabled('github', env.authProviders) && env.github) {
    providers.push(
      GitHubProvider({
        clientId: env.github.clientId,
        clientSecret: env.github.clientSecret,
        allowDangerousEmailAccountLinking: true,
      })
    );
  }

  // Google Provider
  if (isAuthProviderEnabled('google', env.authProviders) && env.google) {
    providers.push(
      GoogleProvider({
        clientId: env.google.clientId,
        clientSecret: env.google.clientSecret,
        allowDangerousEmailAccountLinking: true,
      })
    );
  }

  // SAML Provider
  if (isAuthProviderEnabled('saml', env.authProviders) && env.jackson) {
    providers.push(
      BoxyHQSAMLProvider({
        authorization: { params: { scope: '' } },
        issuer: env.jackson.selfHosted ? env.jackson.externalUrl : env.appUrl,
        clientId: 'dummy',
        clientSecret: 'dummy',
        allowDangerousEmailAccountLinking: true,
        httpOptions: {
          timeout: 30000,
        },
      })
    );
  }

  // IdP-initiated SAML
  if (isAuthProviderEnabled('idp-initiated', env.authProviders) && env.jackson) {
    providers.push(
      CredentialsProvider({
        id: 'boxyhq-idp',
        name: 'IdP Login',
        credentials: {
          code: {
            type: 'text',
          },
        },
        async authorize(credentials) {
          const { code } = credentials || {};

          if (!code) {
            return null;
          }

          const samlLoginUrl = env.jackson!.selfHosted
            ? env.jackson!.url
            : env.appUrl;

          const res = await fetch(`${samlLoginUrl}/api/oauth/token`, {
            method: 'POST',
            body: JSON.stringify({
              grant_type: 'authorization_code',
              client_id: 'dummy',
              client_secret: 'dummy',
              redirect_url: process.env.NEXTAUTH_URL,
              code,
            }),
            headers: {
              'Content-Type': 'application/json',
            },
          });

          if (res.status !== 200) {
            notifications?.forceConsume?.(res);
            return null;
          }

          const json = await res.json();
          if (!json?.access_token) {
            return null;
          }

          const resUserInfo = await fetch(`${samlLoginUrl}/api/oauth/userinfo`, {
            headers: {
              Authorization: `Bearer ${json.access_token}`,
            },
          });

          if (!resUserInfo.ok) {
            notifications?.forceConsume?.(resUserInfo);
            return null;
          }

          const profile = await resUserInfo.json();

          if (profile?.id && profile?.email) {
            return {
              name: [profile.firstName, profile.lastName]
                .filter(Boolean)
                .join(' '),
              image: null,
              ...profile,
            };
          }

          return null;
        },
      })
    );
  }

  // Email (Magic Link) Provider
  if (isAuthProviderEnabled('email', env.authProviders) && env.smtp) {
    providers.push(
      EmailProvider({
        server: {
          host: env.smtp.host,
          port: env.smtp.port,
          auth: {
            user: env.smtp.user,
            pass: env.smtp.password,
          },
        },
        from: env.smtp.from,
        maxAge: 1 * 60 * 60, // 1 hour
        sendVerificationRequest: async ({ identifier, url }) => {
          await email.sendMagicLink(identifier, url);
        },
      })
    );
  }

  // Helper function to create database session
  async function createDatabaseSession(user: any) {
    const sessionToken = randomUUID();
    const expires = new Date(Date.now() + SESSION_MAX_AGE * 1000);

    if (adapter.createSession) {
      await adapter.createSession({
        sessionToken,
        userId: user.id,
        expires,
      });
    }

    setCookie(sessionTokenCookieName, sessionToken, {
      req,
      res,
      expires,
      secure: useSecureCookie,
    });
  }

  // Helper function to link account
  async function linkAccount(user: User, account: Account) {
    if (adapter.linkAccount) {
      return await adapter.linkAccount({
        providerAccountId: account.providerAccountId,
        userId: user.id,
        provider: account.provider,
        type: 'oauth',
        scope: account.scope,
        token_type: account.token_type,
        access_token: account.access_token,
      });
    }
  }

  // Helper function to link user to team (for SAML/SSO)
  async function linkToTeam(profile: Profile, userId: string) {
    const team = await models.getTeam({
      id: (profile as any).requested.tenant,
    });

    // Sort out roles
    const roles = (profile as any).roles || (profile as any).groups || [];
    let userRole: Role = (team.defaultRole || 'MEMBER') as Role;

    for (let role of roles) {
      if (env.groupPrefix) {
        role = role.replace(env.groupPrefix, '');
      }

      // Owner > Admin > Member
      if (
        role.toUpperCase() === 'ADMIN' &&
        userRole.toUpperCase() !== 'OWNER'
      ) {
        userRole = 'ADMIN' as Role;
        continue;
      }

      if (role.toUpperCase() === 'OWNER') {
        userRole = 'OWNER' as Role;
        break;
      }
    }

    // Create admin role if available
    const teamRoleId = models.createAdminRole 
      ? (await models.createAdminRole(team.id)).id 
      : '';

    await models.addTeamMember(team.id, userId, userRole, teamRoleId);
  }

  const isCredentialsProviderCallbackWithDbSession =
    (req as NextApiRequest).query &&
    (req as NextApiRequest).query.nextauth?.includes('callback') &&
    ((req as NextApiRequest).query.nextauth?.includes('credentials') ||
      (req as NextApiRequest).query.nextauth?.includes('boxyhq-idp')) &&
    req.method === 'POST' &&
    env.nextAuth.sessionStrategy === 'database';

  const authOptions: NextAuthOptions = {
    adapter,
    providers,
    pages: {
      signIn: '/auth/login',
      verifyRequest: '/auth/verify-request',
    },
    session: {
      strategy: env.nextAuth.sessionStrategy,
      maxAge: SESSION_MAX_AGE,
    },
    secret: env.nextAuth.secret,
    callbacks: {
      async signIn({ user, account, profile }) {
        if (!user || !user.email || !account) {
          return false;
        }

        if (!email.isEmailAllowed(user.email)) {
          return '/auth/login?error=allow-only-work-email';
        }

        const existingUser = await models.getUser({ email: user.email });
        const isIdpLogin = account.provider === 'boxyhq-idp';

        // Handle credentials provider
        if (isCredentialsProviderCallbackWithDbSession && !isIdpLogin) {
          await createDatabaseSession(user);
        }

        // Login via email (Magic Link)
        if (account?.provider === 'email') {
          return Boolean(existingUser);
        }

        if (account?.provider === 'credentials') {
          return true;
        }

        // First time users
        if (!existingUser) {
          const newUser = await models.createUser({
            name: `${user.name}`,
            email: `${user.email}`,
          });

          await linkAccount(newUser, account);

          if (isIdpLogin && user) {
            await linkToTeam(user as unknown as Profile, newUser.id);
          }

          if (account.provider === 'boxyhq-saml' && profile) {
            await linkToTeam(profile, newUser.id);
          }

          if (isCredentialsProviderCallbackWithDbSession) {
            await createDatabaseSession(newUser);
          }

          // Notify about new user
          notifications?.onNewUser?.(user, undefined);

          return true;
        }

        // Existing users reach here
        if (isCredentialsProviderCallbackWithDbSession) {
          await createDatabaseSession(existingUser);
        }

        const linkedAccount = await models.getAccount({ userId: existingUser.id });

        if (!linkedAccount) {
          await linkAccount(existingUser, account);
        }

        return true;
      },

      async session({ session, token, user }) {
        // When using JWT for sessions, the JWT payload (token) is provided.
        // When using database sessions, the User (user) object is provided.
        if (session?.user && (token || user)) {
          (session.user as any).id = token?.sub || user?.id;
        }

        // Apply name length policies if provided
        const maxNameLength = notifications?.maxLengthPolicies?.name;
        if (maxNameLength) {
          if (user?.name) {
            user.name = user.name.substring(0, maxNameLength);
          }
          if (session?.user?.name) {
            session.user.name = session.user.name.substring(0, maxNameLength);
          }
        }

        return session;
      },

      async jwt({ token, trigger, session, account }) {
        if (trigger === 'signIn' && account?.provider === 'boxyhq-idp') {
          const userByAccount = await adapter.getUserByAccount!({
            providerAccountId: account.providerAccountId,
            provider: account.provider,
          });

          return { ...token, sub: userByAccount?.id };
        }

        if (trigger === 'update' && 'name' in session && session.name) {
          return { ...token, name: session.name };
        }

        return token;
      },
    },
    jwt: {
      encode: async (params) => {
        if (isCredentialsProviderCallbackWithDbSession) {
          return (await getCookie(sessionTokenCookieName, { req, res })) as string || '';
        }

        return encode(params);
      },

      decode: async (params) => {
        if (isCredentialsProviderCallbackWithDbSession) {
          return null;
        }

        return decode(params);
      },
    },
  };

  return authOptions;
}
