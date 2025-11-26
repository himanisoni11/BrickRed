/**
 * Check if an email is a business/work email (not a free email provider)
 * 
 * @param email - Email address to check
 * @param blockedDomains - Object mapping blocked domains to true
 * @returns true if email is from a business domain
 */
function isBusinessEmail(
  email: string,
  blockedDomains: Record<string, boolean>
): boolean {
  if (email.indexOf('@') > 0 && email.indexOf('@') < email.length - 3) {
    const emailDomain = email.split('@')[1];
    return !blockedDomains[emailDomain];
  }
  return false;
}

/**
 * Check if an email address is allowed for signup
 * 
 * If disableNonBusinessEmailSignup is false, all emails are allowed.
 * If true, only business emails (not free email providers) are allowed.
 * 
 * @param email - Email address to validate
 * @param disableNonBusinessEmailSignup - Whether to block free email providers
 * @param blockedDomains - Object mapping blocked email domains to true
 * @returns true if email is allowed
 * 
 * @example
 * ```ts
 * const allowed = isEmailAllowed('user@company.com', true, blockedDomains);
 * // Returns: true
 * 
 * const notAllowed = isEmailAllowed('user@gmail.com', true, blockedDomains);
 * // Returns: false
 * ```
 */
export function isEmailAllowed(
  email: string,
  disableNonBusinessEmailSignup: boolean,
  blockedDomains: Record<string, boolean>
): boolean {
  if (!disableNonBusinessEmailSignup) {
    return true;
  }

  return isBusinessEmail(email, blockedDomains);
}

/**
 * Extract the domain portion from an email address
 * 
 * @param email - Email address
 * @returns Domain portion (everything after @)
 * 
 * @example
 * ```ts
 * const domain = extractEmailDomain('user@example.com');
 * // Returns: 'example.com'
 * ```
 */
export function extractEmailDomain(email: string): string {
  return email.split('@')[1];
}
