import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export const createLocation = async (param: {
  userId: string;
  name: string;
  teamId: string;
}) => {
  const { userId, name, teamId } = param;

  const location = await prisma.location.create({
    data: {
      name,
      teamId
    },
  });

  await addUserLocation(location.id, userId, Role.OWNER);

  // await findOrCreateApp(team.name, team.id);

  return location;
};

export const addUserLocation = async (
  locationId: string,
  userId: string,
  role: Role
) => {
  return await prisma.userLocation.upsert({
    create: {
      locationId,
      userId,
      role
    },
    update: {
      locationId,
      userId,
    },
    where: {
      userId_locationId: {
        userId,
        locationId,
      },
    },
  });
}

export const getAllLocations = async (teamSlug: string) => {
  return await prisma.location.findMany({
    where: {
      Team: {
        slug: teamSlug,
      },
    },
  });
}

export const getLocationDetails = async (locationId: string) => {
  return await prisma.location.findUnique({
    where: {
      id: locationId,
    },
  });
}

export const getUsersByLocation = async (locationId: string) => {
  return await prisma.user.findMany({
    where: {
      UserLocation: {
        some: {
          locationId: locationId,
        },
      },
    },
  });
}

