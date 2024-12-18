import { prisma } from '@/lib/prisma';
import { UserLocation } from '@prisma/client';

export const createUserLocation = async ({
  userId,
  locationId,
}: {
  userId: string;
  locationId: string;
}) => {
  return await prisma.userLocation.create({
    data: {
      userId,
      locationId,
    },
  });
};

export const deleteUserLocation = async (
  userId: string,
  locationId: string
) => {
  return await prisma.userLocation.deleteMany({
    where: {
      userId,
      locationId,
    },
  });
};

export const updateUserLocation = async (id: string, data: any) => {
  return await prisma.userLocation.update({
    where: {
      id,
    },
    data,
  });
};

export const getUserLocationsByUserId = async (userId: string) => {
  return await prisma.userLocation.findMany({
    where: {
      userId,
    },
    include: {
      Location: true,
    },
  });
};

export const getUserLocationById = async (
  id: string
): Promise<UserLocation | null> => {
  return await prisma.userLocation.findUnique({
    where: {
      id,
    },
    include: {
      Location: true,
    },
  });
};

export const removeLocation = async (userId: string, locationId: string) => {
  return await prisma.userLocation.deleteMany({
    where: {
      userId,
      locationId,
    },
  });
};

export const assignLocation = async (userId: string, locationId: string) => {
  return await prisma.userLocation.create({
    data: {
      userId,
      locationId,
    },
  });
};
