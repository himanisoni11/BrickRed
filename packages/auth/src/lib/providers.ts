/**
 * Authentication provider type definition
 * 
 * Supported providers for authentication in the SaaS application
 */
export type AUTH_PROVIDER =
  | 'credentials' // Email/password authentication
  | 'github'      // GitHub OAuth
  | 'google'      // Google OAuth
  | 'saml'        // SAML SSO
  | 'email'       // Magic link via email
  | 'idp-initiated'; // Identity Provider initiated SAML

/**
 * Check if a specific authentication provider is enabled
 * 
 * @param provider - The provider to check
 * @param enabledProviders - Comma-separated string of enabled providers from environment
 * @returns true if the provider is enabled
 * 
 * @example
 * ```ts
 * const enabled = isAuthProviderEnabled('github', 'credentials,github,google');
 * // Returns: true
 * ```
 */
export function isAuthProviderEnabled(
  provider: AUTH_PROVIDER,
  enabledProviders: string
): boolean {
  const providers = enabledProviders?.split(',') || [];
  return providers.includes(provider);
}

/**
 * Get all enabled authentication providers as an object
 * 
 * @param enabledProviders - Comma-separated string of enabled providers from environment
 * @returns Object with boolean flags for each provider
 * 
 * @example
 * ```ts
 * const providers = authProviderEnabled('credentials,github');
 * // Returns: { credentials: true, github: true, google: false, ... }
 * ```
 */
export function authProviderEnabled(enabledProviders: string) {
  return {
    credentials: isAuthProviderEnabled('credentials', enabledProviders),
    github: isAuthProviderEnabled('github', enabledProviders),
    google: isAuthProviderEnabled('google', enabledProviders),
    email: isAuthProviderEnabled('email', enabledProviders),
    saml: isAuthProviderEnabled('saml', enabledProviders),
    'idp-initiated': isAuthProviderEnabled('idp-initiated', enabledProviders),
  };
}
