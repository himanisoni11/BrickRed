import { getTeams } from 'models/team';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed, getCurrentUser } from 'models/user';
import type { NextApiRequest, NextApiResponse } from 'next';
import {
  addUserLocation,
  createLocation,
  getAllLocations,
} from 'models/locations';
import { prisma } from '@/lib/prisma';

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

  // Accept all animal counts dynamically
  const {
    locationName,
    address1,
    address2,
    zip,
    state,
    city,
    phoneNumber,
    email,
<<<<<<< HEAD
=======
    bullsActive,
    bullsInactive,
    cowsActive,
    cowsInactive,
    calvesActive,
    calvesInactive,
>>>>>>> deployment-farm
    zones,
    ...animalCounts // all other keys (e.g. goatActive, sheepInactive, etc)
  } = req.body;

  const user = await getCurrentUser(req, res);
  const teams = await getTeams(user.id);
  const teamId = teams[0].id;

  // Get tenant type
  const teamWithTenant = await prisma.team.findUnique({
    where: { id: teamId },
    include: { TenantType: true },
  });

  const tenantType = teamWithTenant?.TenantType?.name || 'DEFAULT';
  const isFarmTenant = tenantType === 'Farm';
  const isPPETenant = tenantType === 'PPE';

  try {
    // Create location
    const newLocation = await createLocation({
      name: locationName,
      addressL1: address1,
      addressL2: address2 || '',
      city,
      state,
      zip,
      phone: phoneNumber,
      email: email || '',
      teamId,
      tenantType,
      zones: isPPETenant && zones ? zones : [],
    });

<<<<<<< HEAD
    // Get enabled livestock for this team
    let enabledLivestock: Array<{
      livestock: {
        name: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
        description: string | null;
        icon: string | null;
      };
      id: string;
      createdAt: Date;
      updatedAt: Date;
      teamId: string;
      livestockId: string;
      active: boolean;
    }> = [];
    if (isFarmTenant) {
      enabledLivestock = await prisma.teamLivestockItem.findMany({
        where: {
          teamId,
          active: true,
        },
        include: {
          livestock: true,
        },
      });
    }

    // Create animal records for only enabled livestock
    if (isFarmTenant && enabledLivestock.length > 0) {
      for (const item of enabledLivestock) {
        const name = item.livestock.name;
        const icon = item.livestock.icon || '';
        // Get counts from request body
        const activeKey = `${name.toLowerCase()}Active`;
        const inactiveKey = `${name.toLowerCase()}Inactive`;
        const activeAnimal = Number(animalCounts[activeKey] || 0);
        const inactiveAnimal = Number(animalCounts[inactiveKey] || 0);
        await prisma.animal.create({
          data: {
            name,
            icon,
            locationId: newLocation.id,
            activeAnimal,
            inactiveAnimal,
=======
    // Create each animal as a record for this location
    if (isFarmTenant) {
      const animals = [
        { name: 'Bulls', icon: 'bull.svg', activeAnimal: bullsActive, inactiveAnimal: bullsInactive },
        { name: 'Cows', icon: 'cow.svg', activeAnimal: cowsActive, inactiveAnimal: cowsInactive },
        { name: 'Calves', icon: 'calf.svg', activeAnimal: calvesActive, inactiveAnimal: calvesInactive },
      ];
      for (const animal of animals) {
        await prisma.animal.create({
          data: {
            name: animal.name,
            icon: animal.icon,
            locationId: newLocation.id,
            activeAnimal: animal.activeAnimal,
            inactiveAnimal: animal.inactiveAnimal,
>>>>>>> deployment-farm
          },
        });
      }
    }

    // Get the location with its relationships
    const locationWithRelations = await prisma.location.findUnique({
      where: { id: newLocation.id },
      include: {
        Animal: true,
        Zone: true,
      },
    });

    // Associate the current user with the location
    await addUserLocation(newLocation.id, user.id);

    res.status(201).json(locationWithRelations);
  } catch (error) {
    console.error('Error creating location:', error);
    res.status(500).json({ error: 'Failed to create location' });
  }
};
