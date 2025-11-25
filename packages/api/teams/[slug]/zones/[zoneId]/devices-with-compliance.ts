import type { NextApiRequest, NextApiResponse } from 'next';
import { DeviceType, PrismaClient } from '@saas-monorepo/database';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';

// Create a single PrismaClient instance
const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET']);
        res.status(405).json({
          error: { message: `Method ${method} Not Allowed` },
        });
    }
  } catch (error: any) {
    console.error('Error in API handler:', error);
    const message = error.message || 'Something went wrong';
    const status = error.status || 500;

    res.status(status).json({
      error: { message },
    });
  }
}

// Get devices with compliance status
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  const { slug, zoneId } = req.query;
  const locationId = req.query.locationId as string | undefined;
  const allZones = zoneId === 'all' || !zoneId;

  try {
    // Validate request
    if (!slug || typeof slug !== 'string') {
      return res
        .status(400)
        .json({ error: { message: 'Team slug is required' } });
    }

    // Authenticate user
    try {
      const teamMember = await throwIfNoTeamAccess(req, res);
      if (teamMember) {
        throwIfNotAllowed(teamMember, 'LOCATION', 'read');
      } else {
        return res
          .status(401)
          .json({ error: { message: 'Authentication failed' } });
      }
    } catch (authError: any) {
      return res.status(401).json({
        error: { message: authError?.message || 'Authentication failed' },
      });
    }

    // Get the team
    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!team) {
      return res.status(404).json({ error: { message: 'Team not found' } });
    }

    // Build where clause for devices query
    const whereClause: any = {
      deviceType: DeviceType.CAMERA,
    };

    // If location filter is provided
    if (locationId) {
      whereClause.zone = {
        locationId: locationId,
      };
    } else {
      // If no location specified, ensure we only get team's devices
      whereClause.zone = {
        location: {
          teamId: team.id,
        },
      };
    }

    // Add specific zone filter if needed
    if (!allZones) {
      whereClause.zoneId = zoneId as string;
      // Remove the zone object we added for location filtering
      delete whereClause.zone;
    }

    // Get devices with their zones and filter devices
    const devices = await prisma.device.findMany({
      where: whereClause,
      select: {
        id: true,
        name: true,
        status: true,
        ipAddress: true,
        config: true,
        deviceType: true,
        createdAt: true,
        updatedAt: true,
        zoneId: true,
        filterDevice: {
          select: {
            filterId: true,
            compliance: {
              select: {
                id: true,
                timestamp: true,
                severity: true,
                statusId: true,
              },
              orderBy: { timestamp: 'desc' },
              take: 1, // Just get the most recent compliance record
            },
          },
        },
        zone: {
          select: {
            id: true,
            name: true,
            location: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
      orderBy: [
        { zone: { name: 'asc' } }, // First order by zone name
        { name: 'asc' }, // Then by device name
      ],
    });

    // Process devices to add hasViolation property
    const processedDevices = devices.map((device) => {
      // Check if the device has any compliance violations using proper null checking
      // This handles the case where compliance array might be undefined
      const hasComplianceData =
        device.filterDevice &&
        device.filterDevice.compliance &&
        device.filterDevice.compliance.length > 0;

      // Most recent compliance record for this device, if any
      const latestCompliance = hasComplianceData
        ? device.filterDevice?.compliance[0]
        : null;

      return {
        ...device,
        hasViolation: hasComplianceData,
        latestCompliance,
      };
    });

    // Fix the type definition for devicesByZone
    interface ZoneWithDevices {
      id: string;
      name: string;
      devices: any[];
    }

    const devicesByZone: Record<string, ZoneWithDevices> = {};

    processedDevices.forEach((device) => {
      const zoneName = device.zone?.name || 'Unknown Zone';
      const zoneId = device.zone?.id || 'unknown';

      if (!devicesByZone[zoneId]) {
        devicesByZone[zoneId] = {
          id: zoneId,
          name: zoneName,
          devices: [],
        };
      }

      devicesByZone[zoneId].devices.push(device);
    });

    return res.status(200).json({
      data: Object.values(devicesByZone),
    });
  } catch (error: any) {
    console.error('Error fetching devices with compliance:', error);
    return res.status(500).json({
      error: { message: 'Failed to fetch devices' },
    });
  }
};
