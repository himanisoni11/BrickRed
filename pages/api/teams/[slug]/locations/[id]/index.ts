import type { NextApiRequest, NextApiResponse } from 'next';
import { getLocationDetails } from 'models/locations';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      default:
        res.setHeader('Allow', 'GET, PUT');
        res.status(405).json({
          error: { message: `Method ${method} Not Allowed` },
        });
    }
  } catch (error: any) {
    const message = error.message || 'Something went wrong';
    const status = error.status || 500;

    res.status(status).json({ error: { message } });
  }
}

// Get locationDetails
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  const locations = await getLocationDetails(req.query.id as string);

  res.status(200).json({ data: locations });
};
