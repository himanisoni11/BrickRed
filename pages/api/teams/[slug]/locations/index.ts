import { getTeams } from 'models/team';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed, getCurrentUser } from 'models/user';
import type { NextApiRequest, NextApiResponse } from 'next';
import {
  addUserLocation,
  createLocation,
  getAllLocations,
} from 'models/locations';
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
  const teamMember = await throwIfNoTeamAccess(req, res);
  throwIfNotAllowed(teamMember, 'LOCATION', 'read');

  const locations = await getAllLocations(req.query.slug as string);

  res.status(200).json({ data: locations });
};

// Create a location
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  const teamMember = await throwIfNoTeamAccess(req, res);
  throwIfNotAllowed(teamMember, 'LOCATION', 'create');

  const {
    farmName,
    address1,
    address2,
    zip,
    state,
    city,
    phoneNumber,
    email,
    bullsActive,
    bullsInactive,
    cowsActive,
    cowsInactive,
    calvesActive,
    calvesInactive,
  } = req.body;
  const user = await getCurrentUser(req, res);
  const teams = await getTeams(user.id);
  const teamId = teams[0].id;

  const animals = [
    {
      name: 'Bulls',
      activeAnimal: bullsActive,
      inactiveAnimal: bullsInactive,
      icon: 'bulls.svg',
    },
    {
      name: 'Cows',
      activeAnimal: cowsActive,
      inactiveAnimal: cowsInactive,
      icon: 'cows.svg',
    },
    {
      name: 'Calves',
      activeAnimal: calvesActive,
      inactiveAnimal: calvesInactive,
      icon: 'calves.svg',
    },
  ];

  const location = await createLocation({
    name: farmName,
    addressL1: address1,
    addressL2: address2,
    zip,
    state,
    city,
    phone: phoneNumber,
    email,
    teamId,
    animals: {
      create: animals,
    },
  });

  await addUserLocation(location.id, user.id);

  res.status(200).json({ data: location });
};
