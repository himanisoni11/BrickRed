import { slugify } from '@/lib/server-common';
import { ApiError } from '@/lib/errors';
import { createTeam, getTeams, isTeamExists } from 'models/team';
import type { NextApiRequest, NextApiResponse } from 'next';
import { recordMetric } from '@/lib/metrics';
import { createTeamSchema, validateWithSchema } from '@/lib/zod';
import { getCurrentUser } from 'models/user';
import { addUserLocation, createLocation, getAllLocations } from 'models/locations';
import { Role } from '@prisma/client';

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
            res.setHeader('Allow', 'GET');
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
      
// Get Liceneses for a team
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
    const getAllLicenses = async (teamSlug: string) => {
        return await client?.license.findMany({
          where: {
            Team: {
              slug: teamSlug,
            },
          },
        });
      }

  const licenses = await getAllLicenses(req.query.slug as string);
  // console.log("LICENSESSS::: ",licenses)

  res.status(200).json({ data: licenses });
};
