import type { NextApiRequest, NextApiResponse } from 'next';
import { throwIfNoTeamAccess } from '@/models/team';
import { prisma } from '@/lib/prisma';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachWeekOfInterval,
  endOfWeek,
  startOfWeek,
  eachDayOfInterval,
  startOfDay,
  endOfDay,
} from 'date-fns';
import { PPE_COMPLIANCE_MAP } from '../../../../constants/ppe';

export interface TrendDataPoint {
  week: string;
  date: string;
  startDate?: string;
  endDate?: string;
  [key: string]: string | number | undefined;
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
    const { 
      slug, 
      period = 'week', 
      date,
      startDate: startDateParam,
      endDate: endDateParam 
    } = req.query;

    let rangeStart: Date;
    let rangeEnd: Date;

    // Handle date range parameters properly
    if (startDateParam && endDateParam) {
      // Date range mode - FIX: Use UTC methods to avoid timezone issues
      const startDate = new Date(startDateParam as string);
      const endDate = new Date(endDateParam as string);
      
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
        return res.status(400).json({ error: 'Invalid date range format' });
      }
      
      // FIX: Use UTC start/end of day to avoid timezone shifts
      rangeStart = new Date(Date.UTC(
        startDate.getUTCFullYear(),
        startDate.getUTCMonth(),
        startDate.getUTCDate(),
        0, 0, 0, 0
      ));
      
      rangeEnd = new Date(Date.UTC(
        endDate.getUTCFullYear(),
        endDate.getUTCMonth(),
        endDate.getUTCDate(),
        23, 59, 59, 999
      ));
    } else if (date) {
      // Single date mode - show data around that date
      const selectedDate = new Date(date as string);
      
      if (isNaN(selectedDate.getTime())) {
        return res.status(400).json({ error: 'Invalid date format' });
      }
      
      if (period === 'month') {
        // Show 6 months around the selected date
        rangeStart = startOfMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 3, 1));
        rangeEnd = endOfMonth(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 3, 1));
      } else {
        // Show the month containing the selected date
        rangeStart = startOfMonth(selectedDate);
        rangeEnd = endOfMonth(selectedDate);
      }
    } else {
      // Default: current month
      const today = new Date();
      rangeStart = startOfMonth(today);
      rangeEnd = endOfMonth(today);
    }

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

    // Get compliance records filtered by the exact date range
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
          gte: rangeStart,
          lte: rangeEnd,
        },
      },
      select: {
        compliances: true,
        timestamp: true,
      },
    });

    console.log(`Date range: ${rangeStart.toISOString()} to ${rangeEnd.toISOString()}`);
    console.log('Compliance records found:', complianceRecords.length);

    // Generate time periods based on the actual date range
    let periods: Array<{
      start: Date;
      end: Date;
      label: string;
    }> = [];

    if (period === 'month') {
      // Monthly periods within the range
      const months = eachDayOfInterval({ start: rangeStart, end: rangeEnd })
        .filter((date, index, array) => {
          // Get first day of each month in the range
          return date.getDate() === 1 || (index === 0) || (index === array.length - 1);
        });

      months.forEach((monthStart, index) => {
        const monthEnd = index === months.length - 1 ? rangeEnd : endOfMonth(monthStart);
        periods.push({
          start: monthStart,
          end: monthEnd,
          label: format(monthStart, 'MMM yyyy'),
        });
      });
    } else {
      // Weekly periods within the exact range - create consistent 7-day periods
      const totalDays = Math.ceil((rangeEnd.getTime() - rangeStart.getTime()) / (1000 * 60 * 60 * 24));
      const weekCount = Math.ceil(totalDays / 7);

      periods = Array.from({ length: weekCount }, (_, index) => {
        const weekStart = new Date(rangeStart);
        weekStart.setDate(weekStart.getDate() + (index * 7));
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        
        // Clamp to the actual range
        const clampedStart = weekStart < rangeStart ? rangeStart : weekStart;
        const clampedEnd = weekEnd > rangeEnd ? rangeEnd : weekEnd;
        
        // Create consistent labels based on date range
        let label: string;
        if (clampedStart.getTime() === clampedEnd.getTime()) {
          // Single day
          label = format(clampedStart, 'MMM d');
        } else if (clampedStart.getMonth() === clampedEnd.getMonth()) {
          // Same month: "Aug 1-7"
          label = `${format(clampedStart, 'MMM d')}-${format(clampedEnd, 'd')}`;
        } else if (clampedStart.getFullYear() === clampedEnd.getFullYear()) {
          // Different months, same year: "Jul 29 - Aug 4"
          label = `${format(clampedStart, 'MMM d')} - ${format(clampedEnd, 'MMM d')}`;
        } else {
          // Different years: "Dec 26, 23 - Jan 1, 24"
          label = `${format(clampedStart, 'MMM d, yy')} - ${format(clampedEnd, 'MMM d, yy')}`;
        }

        return {
          start: clampedStart,
          end: clampedEnd,
          label,
        };
      });
    }

    // Generate trend data for each period
    const trendData: TrendDataPoint[] = periods.map((periodInfo, index) => {
      const periodRecords = complianceRecords.filter((record) => {
        const recordDate = new Date(record.timestamp);
        return recordDate >= periodInfo.start && recordDate <= periodInfo.end;
      });

      const dataPoint: TrendDataPoint = {
        week: periodInfo.label,
        date: format(periodInfo.start, 'yyyy-MM-dd'),
        startDate: format(periodInfo.start, 'yyyy-MM-dd'),
        endDate: format(periodInfo.end, 'yyyy-MM-dd'),
      };

      // Count violations for each active PPE item type
      for (const [complianceField, itemName] of activePPEItems.entries()) {
        // Use lowercase item name to ensure consistency
        const keyName = itemName.toLowerCase().replace(/[^a-z0-9]/g, ''); // Remove special characters
        let violations = 0;

        periodRecords.forEach((record) => {
          const compliances = record.compliances as Record<string, string>;
          const fieldValue = compliances[complianceField];
          
          // Enhanced check for all non-compliant states
          if (fieldValue === 'No' || 
              fieldValue === 'False' || 
              fieldValue === 'false' || 
              fieldValue === null || 
              fieldValue === undefined || 
              fieldValue === '') {
            violations++;
          }
          // Only 'Yes', 'True', 'true' should be considered compliant
        });

        dataPoint[keyName] = violations;
      }

      return dataPoint;
    });

    console.log('Final trend data sample:', trendData[0]); // Debug log

    return res.status(200).json(trendData);
  } catch (error) {
    console.error('Error fetching trend data:', error);
    res.status(500).json({ error: 'Failed to fetch trend data' });
  }
}
