import type { NextApiRequest, NextApiResponse } from 'next';
import { getSession } from 'next-auth/react';
import { prisma } from '@/lib/prisma';

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const session = await getSession({ req });

  if (!session) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const { slug } = req.query;

  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ message: 'Invalid team slug' });
  }

  // Find team by slug
  const team = await prisma.team.findUnique({
    where: { slug },
    include: {
      // memberships: {
      //   where: {
      //     userId: session.user.id,
      //   },
      // },
    },
  });

  if (!team) {
    return res.status(404).json({ message: 'Team not found' });
  }

  // Check if the user is a member of the team
  if (team.memberships.length === 0) {
    return res.status(403).json({ message: 'Not a team member' });
  }

  // Handle GET request - List all licenses for the team
  if (req.method === 'GET') {
    const licenses = await prisma.license.findMany({
      where: {
        teamId: team.id,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.status(200).json(licenses);
  }

  // Handle POST request - Create a new license for the team
  if (req.method === 'POST') {
    const { name, licenseType, licenseKey, expiryDate, active } = req.body;

    // Basic validation
    if (!name || !licenseType || !licenseKey || !expiryDate) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    try {
      const license = await prisma.license.create({
        data: {
          name,
          licenseType,
          licenseKey,
          expiryDate: new Date(expiryDate),
          active: active ?? true,
          teamId: team.id,
        },
      });

      return res.status(201).json(license);
    } catch (error) {
      console.error('Error creating license:', error);
      return res.status(500).json({ message: 'Failed to create license' });
    }
  }

  return res.status(405).json({ message: 'Method not allowed' });
}
