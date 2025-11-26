import type { NextApiResponse } from 'next';

/**
 * Standard success response format
 */
export interface SuccessResponse<T = any> {
  data: T;
}

/**
 * Paginated response format
 */
export interface PaginatedResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
  };
}

/**
 * Send success response to client
 * 
 * @param res - Next.js response object
 * @param data - Data to send
 * @param statusCode - HTTP status code (default: 200)
 * 
 * @example
 * ```ts
 * export default async function handler(req, res) {
 *   const teams = await getTeams();
 *   return successResponse(res, teams);
 * }
 * ```
 */
export function successResponse<T>(
  res: NextApiResponse,
  data: T,
  statusCode: number = 200
) {
  return res.status(statusCode).json({ data });
}

/**
 * Send paginated response to client
 * 
 * @param res - Next.js response object
 * @param data - Array of data items
 * @param page - Current page number (1-indexed)
 * @param pageSize - Number of items per page
 * @param totalCount - Total number of items
 * 
 * @example
 * ```ts
 * const teams = await getTeams(page, pageSize);
 * const total = await countTeams();
 * return paginatedResponse(res, teams, page, pageSize, total);
 * ```
 */
export function paginatedResponse<T>(
  res: NextApiResponse,
  data: T[],
  page: number,
  pageSize: number,
  totalCount: number
) {
  const totalPages = Math.ceil(totalCount / pageSize);

  return res.status(200).json({
    data,
    pagination: {
      page,
      pageSize,
      totalCount,
      totalPages,
    },
  });
}

/**
 * Send empty success response (e.g., for DELETE operations)
 * 
 * @param res - Next.js response object
 * @param statusCode - HTTP status code (default: 204)
 * 
 * @example
 * ```ts
 * await deleteTeam(id);
 * return emptyResponse(res);
 * ```
 */
export function emptyResponse(res: NextApiResponse, statusCode: number = 204) {
  return res.status(statusCode).end();
}
