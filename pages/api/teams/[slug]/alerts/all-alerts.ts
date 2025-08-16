import { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient, Severity } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
import { getSession } from '@/lib/session';
// Import Alert type from hooks/useAlerts for consistency
import type { Alert } from 'hooks/useAlerts';

const prisma = new PrismaClient();

// Mapping between PPE item names and compliance field names
const PPE_COMPLIANCE_MAP: Record<string, string> = {
  Vest: 'VestCompliance',
  Gloves: 'GlovesCompliance',
  'Hard Hat': 'HardHatCompliance',
  'Ear Protection': 'EarProtectionCompliance',
  'Safety Glasses': 'SafetyGlassesCompliance',
  'Steel-toe Boots': 'Steel-toeBootsCompliance',
  'Respiratory Mask': 'RespiratoryMaskCompliance',
};

// Update the ViolationStats interface to allow numeric operations
interface ViolationStats {
  [key: string]: number | Record<string, number> | any;
}

// Helper function for consistent case-insensitive violation checking
function hasViolation(compliancesLower: Record<string, string>, field: string): boolean {
  // Ensure we do case-insensitive lookup by converting field name to lowercase
  const fieldLower = field.toLowerCase();
  
  // Check all possible capitalization variations
  // 1. Direct lowercase match
  if (compliancesLower[fieldLower] === 'No') return true;
  
  // 2. Try camelCase variation (first letter lowercase)
  const camelCaseField = fieldLower.charAt(0).toLowerCase() + fieldLower.slice(1);
  if (compliancesLower[camelCaseField] === 'No') return true;
  
  // 3. Try PascalCase variation (first letter uppercase)
  const pascalCaseField = fieldLower.charAt(0).toUpperCase() + fieldLower.slice(1);
  if (compliancesLower[pascalCaseField] === 'No') return true;
  
  return false;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const {
      slug,
      startDate,
      endDate,
      zone,
      status,
      severity,
      limit = '25',
      offset = '0',
    } = req.query;

    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ message: 'Team slug is required' });
    }

    await throwIfNoTeamAccess(req, res);
    const session = await getSession(req, res);
    if (!session) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    // Parse limit and offset
    const limitNum = parseInt(limit as string, 10) || 25;
    const offsetNum = parseInt(offset as string, 10) || 0;

    // Get team with active PPE items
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

    // Check if the team has any compliance statuses
    if (team.complianceStatuses.length === 0) {
      return res.status(200).json({
        alerts: [],
        total: 0,
        stats: {},
        zones: [],
        statuses: [],
        severities: Object.values(Severity),
      });
    }

    // Find the default status (where isDefault is true)
    const defaultStatus = team.complianceStatuses.find(
      (status) => status.isDefault
    );

    // Create a set of active compliance fields
    const activeComplianceFields = new Set<string>();
    const ppeItemMap = new Map<string, string>(); // Map from compliance field to PPE item name

    team.teamPPEItem.forEach((item) => {
      const complianceField = PPE_COMPLIANCE_MAP[item.ppeItem.name];
      if (complianceField) {
        activeComplianceFields.add(complianceField);
        ppeItemMap.set(complianceField, item.ppeItem.name);
      }
    });

    // Create a map of filter IDs to zone and location info
    const filterInfo: Record<
      string,
      {
        zoneId: string;
        zoneName: string;
        locationName: string;
        locationId: string;
      }
    > = {};

    // Build the filter info map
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

    // Get all filter IDs
    const filterIds = Object.keys(filterInfo);

    if (filterIds.length === 0) {
      return res.status(200).json({
        alerts: [],
        total: 0,
        stats: {},
        zones: [],
        statuses: team.complianceStatuses,
      });
    }

    // Build date range filter
    let dateFilter: { gte: Date; lte?: Date } = {
      gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), // Default to 1 week ago
    };

    if (startDate && typeof startDate === 'string') {
      dateFilter.gte = new Date(startDate);
    }

    if (endDate && typeof endDate === 'string') {
      dateFilter.lte = new Date(endDate);
    }

    // Filter by zone if provided
    let zoneFilterIds: string[] = filterIds;
    if (zone && typeof zone === 'string') {
      // Get filter IDs for the specific zone
      zoneFilterIds = Object.entries(filterInfo)
        .filter(([_, info]) => info.zoneName === zone || info.zoneId === zone)
        .map(([id, _]) => id);

      if (zoneFilterIds.length === 0) {
        return res.status(200).json({
          alerts: [],
          total: 0,
          stats: {},
          zones: Object.values(filterInfo)
            .map((info) => ({
              id: info.zoneId,
              name: info.zoneName,
              locationId: info.locationId,
              locationName: info.locationName,
            }))
            .filter(
              (zone, index, self) =>
                self.findIndex((z) => z.id === zone.id) === index
            ),
          statuses: team.complianceStatuses,
        });
      }
    }

    // Step 1: Get ALL compliance records that match basic filters (date, zone, severity)
    // This is for calculating accurate status counts
    const baseFilter = {
      filterId: { in: zoneFilterIds },
      timestamp: dateFilter,
      ...(severity && typeof severity === 'string' && Object.values(Severity).includes(severity as Severity)
          ? { severity: severity as Severity }
          : {})
    };

    const allComplianceRecords = await prisma.pPECompliance.findMany({
      where: baseFilter,
      include: {
        complianceStatus: true,
      },
      orderBy: {
        timestamp: 'desc',
      },
    });

    // Initialize status counts and process all records to identify valid ones with violations
    const statusCounts: Record<string, number> = {};
    let validRecordsWithViolations: string[] = [];
    
    // Process each record to check for violations and count by status
    for (const record of allComplianceRecords) {
      const compliances = record.compliances as Record<string, string>;
      
      // Create a lowercase lookup map for case-insensitive matching
      const compliancesLower: Record<string, string> = {};
      Object.entries(compliances).forEach(([key, value]) => {
        compliancesLower[key.toLowerCase()] = value;
      });
      
      // Check if the record has active violations - using our consistent helper
      const hasViolations = Array.from(activeComplianceFields).some(field => 
        hasViolation(compliancesLower, field)
      );
      
      // Check if the record has valid filter/location info
      const hasValidFilter = !!filterInfo[record.filterId];
      
      // Only count and track records that have actual violations
      if (hasViolations && hasValidFilter) {
        validRecordsWithViolations.push(record.id);
        
        // Determine which status this record belongs to
        let recordStatusId: string;
        
        if (record.statusId) {
          // Record has an explicit status
          recordStatusId = record.statusId;
        } else if (defaultStatus) {
          // Record has no status, use default status
          recordStatusId = defaultStatus.id;
        } else {
          // No status and no default, skip this record
          continue;
        }
        
        // Increment count for this status
        statusCounts[recordStatusId] = (statusCounts[recordStatusId] || 0) + 1;
      }
    }

    // Step 2: Apply status filter if provided and get the final list
    let finalValidRecords: string[] = validRecordsWithViolations;
    
    if (status && typeof status === 'string') {
      // Filter the valid records by status
      const statusFilteredRecords = allComplianceRecords.filter(record => {
        // Only include records that are in our valid violations list
        if (!validRecordsWithViolations.includes(record.id)) {
          return false;
        }
        
        // Apply status filter
        if (defaultStatus && status === defaultStatus.id) {
          // For default status, include records with this status OR null status
          return record.statusId === status || record.statusId === null;
        } else {
          // For other statuses, exact match
          return record.statusId === status;
        }
      });
      
      finalValidRecords = statusFilteredRecords.map(r => r.id);
    }

    // Calculate total alerts across all statuses for the "All" tab
    const totalAllAlerts = Object.values(statusCounts).reduce((sum, count) => {
      return sum + (typeof count === 'number' ? count : 0);
    }, 0);

    // Create violation stats object
    const violationStats: ViolationStats = {};
    violationStats._statusCounts = statusCounts;
    violationStats._totalAlerts = totalAllAlerts;

    // Step 3: Apply pagination to the final filtered results
    const totalComplianceRecords = finalValidRecords.length;
    const pageRecordIds = finalValidRecords.slice(offsetNum, offsetNum + limitNum);
    
    // If there are no records for this page, return an empty array
    if (pageRecordIds.length === 0) {
      const uniqueZones = Object.values(filterInfo)
        .map((info) => ({
          id: info.zoneId,
          name: info.zoneName,
          locationId: info.locationId,
          locationName: info.locationName,
        }))
        .filter(
          (zone, index, self) => self.findIndex((z) => z.id === zone.id) === index
        );
        
      return res.status(200).json({
        alerts: [],
        total: totalComplianceRecords,
        limit: limitNum,
        offset: offsetNum,
        stats: violationStats,
        zones: uniqueZones,
        statuses: team.complianceStatuses,
        severities: Object.values(Severity),
      });
    }
    
    // Step 4: Fetch just the records for this page
    const pageComplianceRecords = await prisma.pPECompliance.findMany({
      where: {
        id: { in: pageRecordIds }
      },
      include: {
        complianceStatus: true,
      },
      orderBy: {
        timestamp: 'desc',
      },
    });
    
    // Process the page records into alerts
    const alerts: Alert[] = [];
    
    for (const record of pageComplianceRecords) {
      const compliances = record.compliances as Record<string, string>;
      
      // Create a lowercase lookup map for case-insensitive matching
      const compliancesLower: Record<string, string> = {};
      Object.entries(compliances).forEach(([key, value]) => {
        compliancesLower[key.toLowerCase()] = value;
      });

      // Find violations using our helper function
      const violations = Array.from(activeComplianceFields)
        .filter(field => hasViolation(compliancesLower, field))
        .map(field => {
          // Get the item name for display
          return ppeItemMap.get(field) || field.replace('Compliance', '');
        });

      // We already know these records have violations, but double-check
      if (violations.length === 0) continue;
      
      const filter = filterInfo[record.filterId];
      if (!filter) continue;

      // Determine status
      let alertStatus;
      if (record.complianceStatus) {
        alertStatus = {
          id: record.complianceStatus.id,
          name: record.complianceStatus.name,
          code: record.complianceStatus.code,
          color: record.complianceStatus.color || undefined,
          icon: record.complianceStatus.icon || undefined,
        };
      } else if (defaultStatus) {
        alertStatus = {
          id: defaultStatus.id,
          name: defaultStatus.name,
          code: defaultStatus.code,
          color: defaultStatus.color || undefined,
          icon: defaultStatus.icon || undefined,
        };
      }

      // Add alert to the list
      alerts.push({
        id: record.id,
        workerId: record.workerId,
        timestamp: record.timestamp,
        zone: filter.zoneName,
        location: filter.locationName,
        violations: violations,
        severity: record.severity,
        status: alertStatus,
        comments: record.comments 
          ? (Array.isArray(record.comments) 
              ? record.comments 
              : typeof record.comments === 'object' 
                ? [record.comments as any] 
                : []
            ) as {
              text: string;
              timestamp: string;
              user: string;
              statusFrom?: string;
              statusTo: string;
            }[]
          : []
      });
    }

    // Extract unique zones for filtering with location information
    const uniqueZones = Object.values(filterInfo)
      .map((info) => ({
        id: info.zoneId,
        name: info.zoneName,
        locationId: info.locationId,
        locationName: info.locationName,
      }))
      .filter(
        (zone, index, self) => self.findIndex((z) => z.id === zone.id) === index
      );

    // Return alerts with pagination info, violation stats, and filter options
    return res.status(200).json({
      alerts,
      total: totalComplianceRecords,
      limit: limitNum,
      offset: offsetNum,
      stats: violationStats,
      zones: uniqueZones,
      statuses: team.complianceStatuses,
      severities: Object.values(Severity),
    });
  } catch (error) {
    console.error('Error fetching all alerts:', error);
    return res.status(500).json({ message: 'Internal server error' });
  }
}