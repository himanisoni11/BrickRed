import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';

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
    
    // Process date parameters (single date or date range)
    const dateParam = req.query.date as string;
    const startDateParam = req.query.startDate as string;
    const endDateParam = req.query.endDate as string;
    
    let dateFilter: any = {};
    
    if (startDateParam && endDateParam) {
      // Date range mode - Use UTC methods to avoid timezone issues
      const startDate = new Date(startDateParam);
      const endDate = new Date(endDateParam);
      
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return res.status(400).json({ error: { message: 'Invalid date range format' } });
      }
      
      // Use UTC methods instead of setHours to avoid timezone mutation
      const startOfDayUTC = new Date(Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth(),
        startDate.getUTCDate(),
        0, 0, 0, 0
      ));
      
      const endOfDayUTC = new Date(Date.UTC(
        endDate.getUTCFullYear(),
        endDate.getUTCMonth(),
        endDate.getUTCDate(),
        23, 59, 59, 999
      ));
      
      dateFilter = {
        timestamp: {
          gte: startOfDayUTC,
          lte: endOfDayUTC,
        }
      };
    } else if (dateParam) {
      // Single date mode - Use UTC methods
      const filterDate = new Date(dateParam);
      
      if (isNaN(filterDate.getTime())) {
        return res.status(400).json({ error: { message: 'Invalid date format' } });
      }
      
      const startOfDayUTC = new Date(Date.UTC(
        filterDate.getUTCFullYear(),
        filterDate.getUTCMonth(),
        filterDate.getUTCDate(),
        0, 0, 0, 0
      ));
      
      const endOfDayUTC = new Date(Date.UTC(
        filterDate.getUTCFullYear(),
        filterDate.getUTCMonth(),
        filterDate.getUTCDate(),
        23, 59, 59, 999
      ));
      
      dateFilter = {
        timestamp: {
          gte: startOfDayUTC,
          lte: endOfDayUTC,
        }
      };
    }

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
        ...dateFilter,
        filterDevice: {
          device: {
            zone: {
              location: {
                teamId: team.id,
              },
            },
          },
        },
        // Enhanced filtering to exclude records with completely null compliance data
        compliances: {
          not: null
        }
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
     