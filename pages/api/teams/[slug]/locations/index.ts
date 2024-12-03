import { slugify } from '@/lib/server-common';
import { ApiError } from '@/lib/errors';
import { createTeam, getTeams, isTeamExists } from 'models/team';
import type { NextApiRequest, NextApiResponse } from 'next';
import { recordMetric } from '@/lib/metrics';
import { createTeamSchema, validateWithSchema } from '@/lib/zod';
import { getCurrentUser } from 'models/user';
import { createLocation, getAllLocations } from 'models/locations';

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
        case 'POST':
          await handlePOST(req, res);
          break;
          default:
            res.setHeader('Allow', 'GET, POST');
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
      
// Get locations
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {

  const locations = await getAllLocations(req.query.slug as string);

  res.status(200).json({ data: locations });
};

// Create a location
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  const { name } = validateWithSchema(createTeamSchema, req.body);
  const user = await getCurrentUser(req, res);
  const teams =  await getTeams(user.id);
  const teamId = teams[0].id;
  const slug = slugify(name);

  if (await isTeamExists(slug)) {
    throw new ApiError(400, 'A team with the slug already exists.');
  }

  const team = await createLocation({
    userId: user.id,
    name,
    teamId,
  });

  recordMetric('team.created');

  res.status(200).json({ data: team });
};
