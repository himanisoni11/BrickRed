import { prisma } from '@/lib/prisma';
import { UserLicense } from '@prisma/client';

export const createUserLicense = async ({
  userId,
  purchasedLicenseId,
  expiresAt,
}: {
  userId: string;
  purchasedLicenseId: string;
  expiresAt: Date;
}) => {
  return await prisma.userLicense.create({
    data: {
      userId,
      purchasedLicenseId,
      expiresAt,
    },
  });
};

export const deleteUserLicense = async (
  userId: string,
  purchasedLicenseId: string
) => {
  return await prisma.userLicense.deleteMany({
    where: {
      userId,
      purchasedLicenseId,
    },
  });
};

export const updateUserLicense = async (id: string, data: any) => {
  return await prisma.userLicense.update({
    where: {
      id,
    },
    data,
  });
};

export const getUserLicensesByUserId = async (userId: string) => {
  return await prisma.userLicense.findMany({
    where: {
      userId,
    },
    include: {
      license: true,
    },
  });
};

export const getUserLicenseById = async (
  id: string
): Promise<UserLicense | null> => {
  return await prisma.userLicense.findUnique({
    where: {
      id,
    },
    include: {
      license: true,
    },
  });
};

export const assignLicense = async (
  userId: string,
  purchasedLicenseId: string,
  expiresAt: Date
) => {
  try {
    const newLicense = await prisma.userLicense.create({
      data: {
        userId,
        purchasedLicenseId,
        expiresAt,
      },
    });
    return newLicense;
  } catch (err) {
    throw new Error(`Failed to assign license: ${(err as Error).message}`);
  }
};

export const removeLicense = async (
  userId: string,
  purchasedLicenseId: string
) => {
  try {
    await prisma.userLicense.deleteMany({
      where: {
        userId,
        purchasedLicenseId,
      },
    });
  } catch (err) {
    throw new Error(`Failed to remove license: ${(err as Error).message}`);
  }
};
