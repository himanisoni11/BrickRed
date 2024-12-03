import { useState, useEffect } from 'react';
import { PrismaClient } from '@prisma/client';
import { mutate } from 'swr';

const prisma = new PrismaClient();

export const useLicenses = (slug: string, teamId: string) => {
  const [licenses, setLicenses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const fetchLicenses = async () => {
      try {
        const teamLicenses = await prisma.license.findMany({
          where: { teamId },
        });
        setLicenses(teamLicenses);
      } catch (err) {
        setError(err as Error);
      } finally {
        setLoading(false);
      }
    };

    fetchLicenses();
  }, [teamId]);

  const mutateLicenses = async () => {
    mutate(`/api/teams/${slug}/licenses`);
  };

  return {
    licenses,
    isLoading: loading,
    isError: error,
    mutateLicenses,
  };
};

export const assignLicense = async (userId: string, licenseId: string, expiresAt: Date) => {
  try {
    const newLicense = await prisma.userLicense.create({
      data: {
        userId,
        licenseId,
        expiresAt,
      },
    });
    return newLicense;
  } catch (err) {
    throw new Error(`Failed to assign license: ${(err as Error).message}`);
  }
};

export const removeLicense = async (userId: string, licenseId: string) => {
  try {
    await prisma.userLicense.deleteMany({
      where: {
        userId,
        licenseId,
      },
    });
  } catch (err) {
    throw new Error(`Failed to remove license: ${(err as Error).message}`);
  }
};
