// API package entry point - all API route handlers
// Export all API handlers for monorepo apps to use

// Auth endpoints
export * from './auth/[...nextauth]';
export * from './auth/externalApiGaurd';
export * from './auth/forgot-password';
export * from './auth/join';
export * from './auth/resend-email-token';
export * from './auth/reset-password';
export * from './auth/unlock-account';

// External endpoints
export * from './external/deleteTeam';
export * from './external/seedTenant';

// Health check
export * from './health';
export * from './hello';

// IDP
export * from './idp';

// Invitations
export * from './invitations/[token]';

// Notifications
export * from './notifications/create';
export * from './notifications/index';
export * from './notifications/markAllAsRead';
export * from './notifications/markAsRead';

// OAuth
export * from './oauth/authorize';
export * from './oauth/oidc';
export * from './oauth/saml';
export * from './oauth/token';
export * from './oauth/userinfo';

// Password
export * from './password';

// Sessions
export * from './sessions/[id]';
export * from './sessions/index';

// Teams
export * from './teams/index';

// Trends
export * from './trends';

// Users
export * from './users';

// Webhooks
export * from './webhooks/dsync';
export * from './webhooks/stripe';

// Well-known
export * from './well-known/saml.cer';
