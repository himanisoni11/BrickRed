import bcrypt from 'bcryptjs';

/**
 * Hash a password using bcrypt with cost factor 12
 * 
 * Cost factor 12 provides strong security while maintaining reasonable performance.
 * Higher cost factors exponentially increase computation time, protecting against brute force attacks.
 * 
 * @param password - Plain text password to hash
 * @returns Promise resolving to bcrypt hash (60 characters)
 * 
 * @example
 * ```ts
 * const hash = await hashPassword('userPassword123');
 * // Returns: $2a$12$R9h/cIPz0gi.URNNX3kh2OPST9/PgBkqquzi.Ss7KIUgO2t0jWMUW
 * ```
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

/**
 * Verify a password against a bcrypt hash
 * 
 * Uses constant-time comparison to prevent timing attacks.
 * 
 * @param password - Plain text password to verify
 * @param hash - Bcrypt hash to compare against
 * @returns Promise resolving to true if password matches, false otherwise
 * 
 * @example
 * ```ts
 * const isValid = await verifyPassword('userPassword123', storedHash);
 * if (isValid) {
 *   // Password is correct
 * }
 * ```
 */
export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}
