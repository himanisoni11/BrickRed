import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: { message: 'Method not allowed' } });
  }

  try {
    // Validate and authorize access
    const teamMember = await throwIfNoTeamAccess(req, res);
    const slug = req.query.slug as string;

    // Get team info
    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!team) {
      return res.status(404).json({ error: { message: 'Team not found' } });
    }

    // Count all compliance records for this team following the relationship:
    // team -> location -> zone -> device -> filterDevice -> PPECompliance
    const complianceCount = await prisma.pPECompliance.count({
      where: {
        filterDevice: {
          device: {
            zone: {
              location: {
                teamId: team.id,
              },
            },
          },
        },
      },
    });

    // Return the compliance count
    return res.status(200).json({ count: complianceCount || 0 });
  } catch (error) {
    console.error('Error fetching compliance count:', error);
    return res
      .status(500)
      .json({ error: { message: 'Internal server error' } });
  } finally {
    await prisma.$disconnect();
  }
}
