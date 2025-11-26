import type { User } from '@saas-monorepo/database';

/**
 * Configuration for account locking behavior
 */
export interface AccountLockConfig {
  maxLoginAttempts: number;
}

/**
 * Function type for updating a user in the database
 */
export type UpdateUserFn = (params: {
  where: { id: string };
  data: Partial<User>;
}) => Promise<User>;

/**
 * Increment the login attempt counter for a user
 * 
 * If the user exceeds the maximum login attempts threshold after incrementing,
 * their account will be locked by setting the lockedAt timestamp.
 * 
 * @param user - The user whose login attempts to increment
 * @param updateUser - Function to update user in database (dependency injection)
 * @param config - Account lock configuration with maxLoginAttempts
 * @returns Updated user object
 * 
 * @example
 * ```ts
 * const updatedUser = await incrementLoginAttempts(user, updateUser, {
 *   maxLoginAttempts: 5
 * });
 * ```
 */
export async function incrementLoginAttempts(
  user: User,
  updateUser: UpdateUserFn,
  config: AccountLockConfig
): Promise<User> {
  const updatedUser = await updateUser({
    where: { id: user.id },
    data: {
      invalid_login_attempts: {
        increment: 1,
      } as any, // Prisma increment operator
    },
  });

  // If user now exceeds threshold, lock the account
  if (exceededLoginAttemptsThreshold(updatedUser, config)) {
    await updateUser({
      where: { id: user.id },
      data: {
        lockedAt: new Date(),
      },
    });
  }

  return updatedUser;
}

/**
 * Clear the login attempt counter for a user (on successful login)
 * 
 * @param user - The user whose login attempts to clear
 * @param updateUser - Function to update user in database (dependency injection)
 * 
 * @example
 * ```ts
 * await clearLoginAttempts(user, updateUser);
 * ```
 */
export async function clearLoginAttempts(
  user: User,
  updateUser: UpdateUserFn
): Promise<void> {
  await updateUser({
    where: { id: user.id },
    data: {
      invalid_login_attempts: 0,
    },
  });
}

/**
 * Unlock a user's account
 * 
 * Clears both the login attempt counter and the locked timestamp.
 * 
 * @param user - The user to unlock
 * @param updateUser - Function to update user in database (dependency injection)
 * 
 * @example
 * ```ts
 * await unlockAccount(user, updateUser);
 * ```
 */
export async function unlockAccount(
  user: User,
  updateUser: UpdateUserFn
): Promise<void> {
  await updateUser({
    where: { id: user.id },
    data: {
      invalid_login_attempts: 0,
      lockedAt: null,
    },
  });
}

/**
 * Check if a user has exceeded the maximum allowed login attempts
 * 
 * @param user - The user to check
 * @param config - Account lock configuration with maxLoginAttempts
 * @returns true if user has exceeded the threshold
 * 
 * @example
 * ```ts
 * if (exceededLoginAttemptsThreshold(user, { maxLoginAttempts: 5 })) {
 *   throw new Error('exceeded-login-attempts');
 * }
 * ```
 */
export function exceededLoginAttemptsThreshold(
  user: User,
  config: AccountLockConfig
): boolean {
  return (user.invalid_login_attempts ?? 0) >= config.maxLoginAttempts;
}

/**
 * Check if a user's account is locked
 * 
 * An account is considered locked if it has a lockedAt timestamp AND
 * has exceeded the login attempts threshold.
 * 
 * @param user - The user to check
 * @param config - Account lock configuration with maxLoginAttempts
 * @returns true if account is locked
 * 
 * @example
 * ```ts
 * if (isAccountLocked(user, { maxLoginAttempts: 5 })) {
 *   return 'Your account has been locked due to too many failed login attempts';
 * }
 * ```
 */
export function isAccountLocked(
  user: User,
  config: AccountLockConfig
): boolean {
  return !!user.lockedAt && exceededLoginAttemptsThreshold(user, config);
}
