import { prisma } from '@/lib/prisma';
import { Role } from '@prisma/client';

export const createAnimals = async (
  locationId: string,
  animals: {
    name: string;
    activeAnimal: number;
    inactiveAnimal: number;
    icon: string;
  }[]
) => {
  const createdAnimals = await prisma.animal.createMany({
    data: animals.map((animal) => ({
      name: animal.name,
      icon: '',
      activeAnimal: animal.activeAnimal,
      inactiveAnimal: animal.inactiveAnimal,
      locationId,
    })),
  });

  return createdAnimals;
};

export const createLocation = async (param: {
  name: string;
  addressL1: string;
  addressL2?: string;
  zip: string;
  state: string;
  city: string;
  phone: string;
  email?: string;
  teamId: string;
  // userId: string
  animals: {
    create: {
      icon: string;
      name: string;
      activeAnimal: number;
      inactiveAnimal: number;
    }[];
  };
}) => {
  const {
    name,
    addressL1,
    addressL2,
    zip,
    state,
    city,
    phone,
    email,
    teamId,
    animals,
  } = param;

  const location = await prisma.location.create({
    data: {
      name,
      addressL1,
      addressL2,
      zip,
      state,
      city,
      phone,
      email,
      teamId,
    },
  });

  await createAnimals(location.id, animals.create);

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
      role,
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
};

export const updateUserLocation = async (
  locationId: string,
  userId: string,
  isChecked: Boolean
) => {
  return await prisma.userLocation.update({
    data: {
      isActive: isChecked.valueOf(),
    },
    where: {
      userId_locationId: {
        userId,
        locationId,
      },
    },
  });
};

export const getAllLocations = async (teamSlug: string) => {
  return await prisma.location.findMany({
    where: {
      Team: {
        slug: teamSlug,
      },
    },
    include: {
      Animal: true, // Include the related animals data
    },
  });
};

export const getLocationDetails = async (locationId: string) => {
  return await prisma.location.findUnique({
    where: {
      id: locationId,
    },
    include: {
      Animal: true,
    },
  });
};

export const getUsersByLocation = async (locationId: string) => {
  return await prisma.user.findMany({
    where: {
      UserLocation: {
        some: {
          locationId: locationId,
        },
      },
    },
    include: {
      UserLocation: true,
    },
  });
};
