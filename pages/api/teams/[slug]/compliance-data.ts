import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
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
    
    // Process date parameter
    const dateParam = req.query.date as string;
    let filterDate: Date | undefined;
    
    if (dateParam) {
      filterDate = new Date(dateParam);
      
      // Check if date is valid
      if (isNaN(filterDate.getTime())) {
        return res.status(400).json({ error: { message: 'Invalid date format' } });
      }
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

    // Prepare date filter for compliance records
    const dateFilter = filterDate 
      ? {
          timestamp: {
            gte: new Date(filterDate.setHours(0, 0, 0, 0)),
            lt: new Date(filterDate.setHours(23, 59, 59, 999)),
          }
        } 
      : {};

    // Get compliance data filtered by date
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
      take: 1000,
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
          if (value === 'Yes') {
            complianceStats[field].compliant++;
          }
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