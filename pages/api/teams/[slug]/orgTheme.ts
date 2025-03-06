import { ApiError } from '@/lib/errors';
import { getOrgTheme } from 'models/orgTheme';
import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  try {
    switch (req.method) {
      case 'GET':
        await handleGET(req, res);
        break;
      default:
        res.setHeader('Allow', 'GET');
        res.status(405).json({
          error: { message: `Method ${req.method} Not Allowed` },
        });
    }
  } catch (error: any) {
    const message = error.message || 'Something went wrong';
    const status = error.status || 500;

    res.status(status).json({ error: { message } });
  }
}

// Get theme for the current team
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  const { slug } = req.query;
  if (!slug) {
    throw new ApiError(400, 'Team slug is required');
  }
  const theme = await getOrgTheme(Array.isArray(slug) ? slug[0] : slug);

  res.json({ data: theme });
};
