import { slugify } from '@/lib/server-common';
import { ApiError } from '@/lib/errors';
import { createTeam, getTeams, isTeamExists } from 'models/team';
import type { NextApiRequest, NextApiResponse } from 'next';
import { recordMetric } from '@/lib/metrics';
import { createTeamSchema, validateWithSchema } from '@/lib/zod';
import { getCurrentUser } from 'models/user';
import { addUserLocation, getAllLocations, getLocationDetails, getUsersByLocation, updateUserLocation } from 'models/locations';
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
        case 'POST':
          await handlePOST(req, res);
          break;
          case 'PUT':
            await handlePUT(req, res);
          default:
            res.setHeader('Allow', 'GET, POST, PUT',);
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
      
// Get locationUsers
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {

  // console.log('Req Query', req.query.id);
  const locationUsers = await getUsersByLocation(req.query.id as string);
  // console.log("locationUsers:: ", locationUsers);
  

  res.status(200).json({ data: locationUsers });
};

// Create a location
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  // const { name } = validateWithSchema(createTeamSchema, req.body);
  const {userId, teamSlug, locationId,} = req.body;
  console.log('Req Body', req.body);

  const userLocation = await addUserLocation(
    locationId,
    userId,
    Role.MEMBER,
  );

  // recordMetric('team.created');

  res.status(200).json({ data: userLocation });
};

const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
 const {userId, locationId, isChecked} = req.body;

  const userLocation = await updateUserLocation(
    locationId,
    userId,
   isChecked
  );

  // recordMetric('team.created');

  res.status(200).json({ data: userLocation });
}