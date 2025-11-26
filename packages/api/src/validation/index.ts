import { z, ZodSchema } from 'zod';
import { ApiError, ErrorCode } from '../errors';

/**
 * Validate request body against a Zod schema
 * 
 * @param data - Data to validate
 * @param schema - Zod schema
 * @returns Validated and typed data
 * @throws ApiError with validation errors if validation fails
 * 
 * @example
 * ```ts
 * const createTeamSchema = z.object({
 *   name: z.string().min(1),
 *   slug: z.string().min(1),
 * });
 * 
 * const validated = validateRequest(req.body, createTeamSchema);
 * // validated is now typed as { name: string; slug: string }
 * ```
 */
export function validateRequest<T>(data: unknown, schema: ZodSchema<T>): T {
  try {
    return schema.parse(data);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const details = error.errors.reduce((acc, err) => {
        const path = err.path.join('.');
        acc[path] = err.message;
        return acc;
      }, {} as Record<string, string>);

      throw new ApiError(
        ErrorCode.UNPROCESSABLE_ENTITY,
        'Validation failed',
        details
      );
    }
    throw error;
  }
}

/**
 * Validate query parameters against a Zod schema
 * 
 * @param query - Query parameters object
 * @param schema - Zod schema
 * @returns Validated and typed query parameters
 * 
 * @example
 * ```ts
 * const querySchema = z.object({
 *   page: z.coerce.number().int().positive().default(1),
 *   pageSize: z.coerce.number().int().positive().max(100).default(20),
 * });
 * 
 * const params = validateQuery(req.query, querySchema);
 * ```
 */
export function validateQuery<T>(query: unknown, schema: ZodSchema<T>): T {
  return validateRequest(query, schema);
}

/**
 * Common pagination schema
 */
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  pageSize: z.coerce.number().int().positive().max(100).default(20),
});

/**
 * Pagination params type
 */
export type PaginationParams = z.infer<typeof paginationSchema>;
