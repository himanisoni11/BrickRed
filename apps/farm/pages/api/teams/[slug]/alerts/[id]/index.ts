import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient, Severity } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { getSession } from '@/lib/session';
import type { Alert } from '@saas-monorepo/core';
import { PPE_COMPLIANCE_MAP, getPPEItemFromComplianceField } from '@/constants/ppe';

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const { slug, id } = req.query;

    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ message: 'Team slug is required' });
    }
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ message: 'Alert ID is required' });
    }

    await throwIfNoTeamAccess(req, res);
    const session = await getSession(req, res);
    if (!session) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Get team with active PPE items and statuses
    const team = await prisma.team.findUnique({
      where: { slug },
      include: {
        teamPPEItem: {
          where: { active: true },
          include: { ppeItem: true },
        },
        complianceStatuses: true,
        locations: {
          select: {
            id: true,
            name: true,
            Zone: {
              select: {
                id: true,
                name: true,
                devices: {
                  select: {
                    id: true,
                    filterDevice: {
                      select: {
                        filterId: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!team) {
      return res.status(404).json({ message: 'Team not found' });
    }

    // Build active compliance fields and mapping (all lowercase for case-insensitive matching)
    const activeComplianceFields = new Set<string>();
    const ppeItemMap = new Map<string, string>();
    team.teamPPEItem.forEach((item) => {
      // Use the centralized mapping
      const complianceField = PPE_COMPLIANCE_MAP[item.ppeItem.name];
      if (complianceField) {
        activeComplianceFields.add(complianceField);
        ppeItemMap.set(complianceField, item.ppeItem.name);
      }
    });

    // Build filter info map
    const filterInfo: Record<
      string,
      {
        zoneId: string;
        zoneName: string;
        locationName: string;
        locationId: string;
      }
    > = {};
    for (const location of team.locations) {
      for (const zone of location.Zone) {
        for (const device of zone.devices) {
          if (device.filterDevice) {
            filterInfo[device.filterDevice.filterId] = {
              zoneId: zone.id,
              zoneName: zone.name,
              locationName: location.name,
              locationId: location.id,
            };
          }
        }
      }
    }

    // Fetch the compliance record by ID
    const record = await prisma.pPECompliance.findUnique({
      where: { id },
      include: {
        complianceStatus: true,
      },
    });

    if (!record) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Lowercase lookup for case-insensitive matching
    const compliances = record.compliances as Record<string, string>;
    const compliancesLower: Record<string, string> = {};
    Object.entries(compliances || {}).forEach(([key, value]) => {
      compliancesLower[key.toLowerCase()] = value;
    });

    // Find ALL violations (non-compliant items) and filter by active PPE items (case-insensitive)
    const violations: string[] = [];
    
    Array.from(activeComplianceFields).forEach(field => {
      // Check if this field has a violation
      const variations = [
        field,
        field.charAt(0).toLowerCase() + field.slice(1),
        field.charAt(0).toUpperCase() + field.slice(1),
      ];
      
      const hasViolation = variations.some(variation => 
        compliancesLower[variation.toLowerCase()] === 'No'
      );
      
      if (hasViolation) {
        // Use the centralized utility function
        const displayName = getPPEItemFromComplianceField(field) || field.replace('Compliance', '');
        violations.push(displayName);
      }
    });

    // If no violations or no valid filter info, treat as not found
    const filter = filterInfo[record.filterId];
    if (violations.length === 0 || !filter) {
      return res.status(404).json({ message: 'Alert not found' });
    }

    // Compose the alert object
    const alert: Alert = {
      id: record.id,
      workerId: record.workerId,
      timestamp: record.timestamp,
      zone: filter.zoneName,
      location: filter.locationName,
      violations,
      severity: record.severity,
      status: record.complianceStatus
        ? {
            id: record.complianceStatus.id,
            name: record.complianceStatus.name,
            code: record.complianceStatus.code,
            color: record.complianceStatus.color || undefined,
            icon: record.complianceStatus.icon || undefined,
          }
        : team.complianceStatuses.find(s => s.isDefault)
        ? {
            id: team.complianceStatuses.find(s => s.isDefault)!.id,
            name: team.complianceStatuses.find(s => s.isDefault)!.name,
            code: team.complianceStatuses.find(s => s.isDefault)!.code,
            color: team.complianceStatuses.find(s => s.isDefault)!.color || undefined,
            icon: team.complianceStatuses.find(s => s.isDefault)!.icon || undefined,
          }
        : undefined,
      comments: record.comments
        ? (Array.isArray(record.comments)
            ? record.comments
            : typeof record.comments === 'object'
              ? [record.comments as any]
              : []
          ) as Alert['comments']
        : [],
      imageUrl: (record as any).imageUrl || undefined,
    };

    return res.status(200).json({ alert });
  } catch (error) {
    console.error('Error fetching alert details:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}
       