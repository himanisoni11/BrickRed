import { NextApiRequest, NextApiResponse } from 'next';

// Type for Next.js API handler
type NextApiHandler = (req: NextApiRequest, res: NextApiResponse) => Promise<void> | void;

/**
 * Authentication middleware for Next.js API routes
 * Verifies that requests include a valid API key
 */
export function withApiKeyAuth(handler: NextApiHandler): NextApiHandler {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const API_KEY = process.env.EXTERNAL_API_KEY; // Load the secret API key from environment
    
    // Check for the key in a common header like 'x-api-key' or 'Authorization: Bearer YOUR_KEY'
    const providedKey = req.headers['x-api-key'] as string;

    if (!providedKey) {
      console.warn('API Key Error: Missing x-api-key header');
      // 401 Unauthorized: Authentication is required and has failed or has not yet been provided.
      return res.status(401).json({ error: 'Unauthorized: API key required.' });
    }

    // IMPORTANT: Use a constant-time comparison for security keys
    // to prevent timing attacks. Direct comparison is shown here for simplicity.
    // In production, consider libraries like `crypto.timingSafeEqual`.
    if (providedKey !== API_KEY) {
      console.warn('API Key Error: Invalid API key provided.');
      // 403 Forbidden: The server understood the request but refuses to authorize it.
      return res.status(403).json({ error: 'Forbidden: Invalid API key.' });
    }

    // If keys match, proceed to the handler
    console.log('API Key authenticated successfully.');
    return handler(req, res);
  };
}
