import type { NextApiRequest, NextApiResponse } from 'next';
import { throwIfNoTeamAccess } from 'models/team';
import { prisma } from '@/lib/prisma';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
  endOfWeek,
} from 'date-fns';
import { PPE_COMPLIANCE_MAP } from '../../../../constants/ppe';

export interface TrendDataPoint {
  week: string;
  date: string;
  [key: string]: string | number; // Allow dynamic PPE type keys
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<TrendDataPoint[] | { error: string }>
) {
  try {
    if (req.method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({ error: `Method ${req.method} Not Allowed` });
    }

    // Authenticate request
    const teamMember = await throwIfNoTeamAccess(req, res);
    const { slug, period = 'week', date } = req.query;

    // Determine target date - use selected date or default to current date
    const selectedDate = date ? new Date(date as string) : new Date();
    const targetMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);

    // Get team and active PPE items
    const team = await prisma.team.findUnique({
      where: { slug: slug as string },
      include: {
        teamPPEItem: {
          where: { active: true },
          include: { ppeItem: true },
        },
      },
    });

    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    // Create a map of active PPE items for tracking violations using centralized mapping
    const activePPEItems = new Map<string, string>();
    team.teamPPEItem.forEach((item) => {
      const complianceField = PPE_COMPLIANCE_MAP[item.ppeItem.name];
      if (complianceField) {
        activePPEItems.set(complianceField, item.ppeItem.name);
      }
    });

    // Get compliance records filtered by the selected month
    const complianceRecords = await prisma.pPECompliance.findMany({
      where: {
        filterDevice: {
          device: {
            zone: {
              location: {
                Team: {
                  slug: slug as string,
                },
              },
            },
          },
        },
        timestamp: { 
          gte: startOfMonth(targetMonth),
          lte: endOfMonth(targetMonth),
        },
      },
      select: {
        compliances: true,
        timestamp: true,
      },
    });

    console.log('Compliance records found:', complianceRecords.length);
    if (complianceRecords.length > 0) {
      console.log('Sample compliance record:', complianceRecords[0].compliances);
    }

    // Always show weeks of the selected month
    const monthStart = startOfMonth(targetMonth);
    const monthEnd = endOfMonth(targetMonth);
    
    const weeks = eachWeekOfInterval({
      start: monthStart,
      end: monthEnd,
    });

    let trendData: TrendDataPoint[] = weeks.map((weekStart, index) => {
      const weekEnd = endOfWeek(weekStart);
      const clampedWeekEnd = weekEnd > monthEnd ? monthEnd : weekEnd;

      const weekRecords = complianceRecords.filter((record) => {
        const recordDate = new Date(record.timestamp);
        return recordDate >= weekStart && recordDate <= clampedWeekEnd;
      });

      const dataPoint: TrendDataPoint = {
        week: `Week ${index + 1}`,
        date: format(weekStart, 'yyyy-MM-dd'),
      };

      // Count violations for each active PPE item type
      for (const [complianceField, itemName] of activePPEItems.entries()) {
        const shortName = itemName.toLowerCase();
        let violations = 0;

        weekRecords.forEach((record) => {
          const compliances = record.compliances as Record<string, string>;
          if (compliances[complianceField] === 'No') {
            violations++;
          }
        });

        dataPoint[shortName] = violations;
      }

      return dataPoint;
    });

    return res.status(200).json(trendData);
  } catch (error) {
    console.error('Error fetching trend data:', error);
    res.status(500).json({ error: 'Failed to fetch trend data' });
  }
}
       