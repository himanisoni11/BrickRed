import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'POST') {
    const { userId, licenseId } = req.body;

    try {
      const newLicense = await prisma.userLicense.create({
        data: {
          userId,
          purchasedLicenseId: licenseId,
        },
      });
      res.status(200).json(newLicense);
    } catch (err) {
      res
        .status(500)
        .json({ error: `Failed to assign license: ${(err as Error).message}` });
    }
  } else {
    res.setHeader('Allow', ['POST']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
