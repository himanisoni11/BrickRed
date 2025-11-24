import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import type { ComplianceData } from '../../../../types/compliance';
import { PPE_COMPLIANCE_MAP, getPPEItemFromComplianceField } from '../../../../constants/ppe';

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ComplianceData | { error: { message: string } }>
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

    // Get team info with active PPE items
    const team = await prisma.team.findUnique({
      where: { slug },
      include: {
        teamPPEItem: {
          where: { active: true },
          include: { ppeItem: true },
        },
      },
    });

    if (!team) {
      return res.status(404).json({ error: { message: 'Team not found' } });
    }

    // Get compliance data filtered by date - REMOVE THE LIMIT to process all records
    const complianceRecords = await prisma.pPECompliance.findMany({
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
      },
      orderBy: { timestamp: 'desc' },
      // Removed take limit to process all records in date range
    });

    // Get active PPE items for this team
    const activePPEItems = team.teamPPEItem.map((item) => item.ppeItem.name);

    // Handle empty response
    if (complianceRecords.length === 0) {
      return res.status(200).json({
        overall: 0,
        ppeCompliance: activePPEItems.reduce((acc, item) => ({ ...acc, [item]: 0 }), {}),
        activePpeItems: activePPEItems,
      });
    }

    // Process compliance data using centralized mapping
    const complianceStats: Record<string, { total: number; compliant: number }> = {};

    // Initialize counts for active PPE items only
    activePPEItems.forEach((item) => {
      const dbField = PPE_COMPLIANCE_MAP[item];
      if (dbField) {
        complianceStats[dbField] = { total: 0, compliant: 0 };
      }
    });

    // Count compliances
    complianceRecords.forEach((record) => {
      const compliances = record.compliances as Record<string, string>;

      Object.entries(compliances).forEach(([field, value]) => {
        if (complianceStats[field]) {
          complianceStats[field].total++;
          
          // Enhanced check for all compliant states
          if (value === 'Yes' || 
              value === 'True' || 
              value === 'true') {
            complianceStats[field].compliant++;
          }
          // 'No', 'False', 'false', null, undefined, empty string = non-compliant
        }
      });
    });

    // Calculate percentages and prepare response using utility function
    const ppeCompliance: Record<string, number> = {};
    let overallTotal = 0;
    let overallCompliant = 0;

    Object.entries(complianceStats).forEach(([field, counts]) => {
      const itemName = getPPEItemFromComplianceField(field);
      
      if (itemName && counts.total > 0) {
        ppeCompliance[itemName] = (counts.compliant / counts.total) * 100;
        overallTotal += counts.total;
        overallCompliant += counts.compliant;
      } else if (itemName) {
        ppeCompliance[itemName] = 0;
      }
    });

    const overall = overallTotal > 0 ? (overallCompliant / overallTotal) * 100 : 0;

    return res.status(200).json({
      overall,
      ppeCompliance,
      activePpeItems: activePPEItems,
    });
  } catch (error) {
    console.error('Error fetching compliance data:', error);
    return res.status(500).json({ error: { message: 'Internal server error' } });
  } finally {
    await prisma.$disconnect();
  }
}