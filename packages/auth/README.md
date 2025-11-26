# @saas-monorepo/auth

Comprehensive authentication package for the SaaS monorepo. Provides NextAuth configuration, authentication utilities, middleware, type definitions, and reusable React components.

## Features

✅ **NextAuth Configuration Factory** - Centralized NextAuth setup with dependency injection  
✅ **Multiple Auth Providers** - Credentials, GitHub, Google, SAML SSO, Magic Links  
✅ **Session Management** - Support for both JWT and database sessions  
✅ **Account Security** - Login attempt tracking and account locking  
✅ **Email Validation** - Business email domain checking  
✅ **reCAPTCHA Integration** - Bot protection for auth forms  
✅ **Middleware** - Route protection for Next.js apps  
✅ **Type Safety** - Full TypeScript support with NextAuth extensions  
✅ **React Components** - Reusable auth UI components  

## Installation

This package is part of the monorepo and installed automatically via workspace dependencies:

```json
{
  "dependencies": {
    "@saas-monorepo/auth": "workspace:*"
  }
}
```

## Usage

### 1. Password Hashing

```typescript
import { hashPassword, verifyPassword } from '@saas-monorepo/auth';

// Hash a password (bcrypt cost factor 12)
const hash = await hashPassword('userPassword123');

// Verify a password
const isValid = await verifyPassword('userPassword123', hash);
```

### 2. NextAuth Configuration

Create your NextAuth configuration with dependency injection:

```typescript
// apps/ppe/lib/nextAuth.ts
import { getAuthOptions } from '@saas-monorepo/auth';
import { getUser, createUser, updateUser, getAccount } from 'models/user';
import { getTeam, addTeamMember, createAdminRole } from 'models/team';
import { isEmailAllowed } from '@/lib/email/utils';
import { sendMagicLink } from '@/lib/email/sendMagicLink';
import env from '@/lib/env';

export const getAuthOptionsForApp = (req, res) => {
  return getAuthOptions(req, res, {
    env: {
      appUrl: env.appUrl,
      authProviders: env.authProviders, // e.g., 'credentials,github,google'
      nextAuth: {
        secret: env.nextAuth.secret,
        sessionStrategy: env.nextAuth.sessionStrategy, // 'jwt' or 'database'
      },
      github: {
        clientId: env.github.clientId,
        clientSecret: env.github.clientSecret,
      },
      google: {
        clientId: env.google.clientId,
        clientSecret: env.google.clientSecret,
      },
      recaptcha: {
        siteKey: env.recaptcha.siteKey,
        secretKey: env.recaptcha.secretKey,
      },
      confirmEmail: env.confirmEmail,
      maxLoginAttempts: env.maxLoginAttempts,
    },
    models: {
      getUser,
      createUser,
      updateUser,
      getAccount,
      getTeam,
      addTeamMember,
      createAdminRole,
    },
    email: {
      isEmailAllowed,
      sendMagicLink,
    },
    notifications: {
      onNewUser: (user, team) => {
        console.log('New user signed up:', user.email);
      },
    },
  });
};
```

Then use it in your NextAuth API route:

```typescript
// apps/ppe/pages/api/auth/[...nextauth].ts
import NextAuth from 'next-auth';
import type { NextApiRequest, NextApiResponse } from 'next';
import { getAuthOptionsForApp } from '@/lib/nextAuth';

export default async function auth(req: NextApiRequest, res: NextApiResponse) {
  const authOptions = getAuthOptionsForApp(req, res);
  return await NextAuth(req, res, authOptions);
}
```

### 3. Middleware (Route Protection)

```typescript
// apps/ppe/middleware.ts
import { createAuthMiddleware } from '@saas-monorepo/auth';
import env from './lib/env';

export default createAuthMiddleware({
  unauthenticatedRoutes: [
    '/api/auth/**',
    '/auth/**',
    '/api/external/**',
    '/api/health',
    '/terms',
    '/privacy',
  ],
  sessionStrategy: env.nextAuth.sessionStrategy,
  nextAuthSecret: env.nextAuth.secret,
  appUrl: env.appUrl,
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/auth/session).*)'],
};
```

### 4. Session Management

```typescript
import { getSession } from '@saas-monorepo/auth';
import { getAuthOptionsForApp } from '@/lib/nextAuth';

export default async function handler(req, res) {
  const authOptions = getAuthOptionsForApp(req, res);
  const session = await getSession(req, res, authOptions);
  
  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  
  // Use session.user ...
  res.json({ user: session.user });
}
```

### 5. Account Locking

```typescript
import {
  incrementLoginAttempts,
  clearLoginAttempts,
  exceededLoginAttemptsThreshold,
  isAccountLocked,
} from '@saas-monorepo/auth';
import { updateUser } from 'models/user';

const user = await getUser({ email: 'user@example.com' });

// Check if account is locked
if (isAccountLocked(user, { maxLoginAttempts: 5 })) {
  throw new Error('Account is locked due to too many failed login attempts');
}

// Increment failed login attempts
const updatedUser = await incrementLoginAttempts(
  user,
  updateUser,
  { maxLoginAttempts: 5 }
);

// Clear attempts on successful login
await clearLoginAttempts(user, updateUser);
```

### 6. Email Validation

```typescript
import { isEmailAllowed, extractEmailDomain } from '@saas-monorepo/auth';
import blockedDomains from '@/lib/email/freeEmailService.json';

// Check if email is allowed (not a free provider)
const allowed = isEmailAllowed(
  'user@company.com',
  true, // disableNonBusinessEmailSignup
  blockedDomains
);

// Extract domain
const domain = extractEmailDomain('user@example.com'); // 'example.com'
```

### 7. reCAPTCHA Validation

```typescript
import { validateRecaptcha } from '@saas-monorepo/auth';

try {
  await validateRecaptcha(req.body.recaptchaToken, {
    siteKey: env.recaptcha.siteKey,
    secretKey: env.recaptcha.secretKey,
  });
  // reCAPTCHA valid, proceed
} catch (error) {
  // Invalid reCAPTCHA
  return res.status(400).json({ error: 'Invalid captcha' });
}
```

### 8. Provider Utilities

```typescript
import { isAuthProviderEnabled, authProviderEnabled } from '@saas-monorepo/auth';

// Check single provider
if (isAuthProviderEnabled('github', env.authProviders)) {
  // GitHub OAuth is enabled
}

// Get all providers
const providers = authProviderEnabled(env.authProviders);
// { credentials: true, github: true, google: false, ... }
```

### 9. React Components

```tsx
import { AgreeMessage } from '@saas-monorepo/auth';

export function LoginPage() {
  return (
    <form>
      {/* Your login form */}
      <button type="submit">Sign In</button>
      
      {/* Terms & Privacy agreement message */}
      <AgreeMessage text="Sign In" />
    </form>
  );
}
```

### 10. TypeScript Types

```typescript
import type {
  Session,
  User,
  Account,
  NextAuthOptions,
  AUTH_PROVIDER,
  NextAuthEnvConfig,
  NextAuthModelFunctions,
} from '@saas-monorepo/auth';

// Extended session type with user ID and roles
const session: Session = await getSession(req, res, authOptions);
console.log(session.user.id); // Type-safe access to user ID
console.log(session.user.roles); // Optional team roles
```

## Architecture

The package uses **dependency injection** to remain decoupled from app-specific implementations:

- **Database models** (`getUser`, `createUser`, etc.) are passed as parameters
- **Email functions** (`isEmailAllowed`, `sendMagicLink`) are injected
- **Environment configuration** is provided by the consuming app
- **Notifications** (Slack, analytics) are optional callbacks

This allows the package to be shared across multiple apps (PPE, Farm) while each app maintains its own database schema, email templates, and business logic.

## Package Structure

```
packages/auth/
├── src/
│   ├── lib/                    # Core authentication utilities
│   │   ├── password.ts         # Password hashing (bcrypt)
│   │   ├── providers.ts        # Provider configuration
│   │   ├── recaptcha.ts        # reCAPTCHA validation
│   │   ├── email-validation.ts # Email domain validation
│   │   ├── account-lock.ts     # Login attempt tracking
│   │   ├── session.ts          # Session management
│   │   ├── middleware.ts       # Route protection
│   │   └── nextauth-config.ts  # NextAuth factory
│   ├── components/             # React components
│   │   └── AgreeMessage.tsx    # Terms/Privacy message
│   ├── types/                  # TypeScript types
│   │   └── index.ts            # NextAuth type extensions
│   └── index.ts                # Main entry point
├── package.json
├── tsup.config.ts              # Build configuration
└── README.md                   # This file
```

## Dependencies

### Required
- `next-auth` - Authentication framework
- `@next-auth/prisma-adapter` - Prisma integration
- `bcryptjs` - Password hashing
- `cookies-next` - Cookie management
- `micromatch` - Glob pattern matching
- `@saas-monorepo/database` - Shared database package
- `@saas-monorepo/core` - Shared core utilities

### Peer Dependencies
- `next` - Next.js framework (v14 or v15)
- `react` - React library

## Contributing

When adding new auth functionality:

1. Keep dependencies minimal and injectable
2. Use dependency injection for app-specific functions
3. Document all exported functions with JSDoc
4. Add TypeScript types for all parameters and returns
5. Update this README with usage examples
6. Update the tsup.config.ts if adding new entry points

## License

MIT
