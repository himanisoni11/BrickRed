import type { NextApiRequest, NextApiResponse } from 'next';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';
import { PrismaClient, DeviceStatus, DeviceType } from '@saas-monorepo/database';


// Define strict types for device data with index signature for Prisma JSON compatibility
interface DeviceConfig {
  connectionType?: string;
  rtspUrl?: string;
  username?: string;
  password?: string;
  fps?: number;
  resolution?: string;
  authenticated?: boolean;
  apiEndpoint?: string;
  apiKey?: string;
  webSocketUrl?: string;
  [key: string]: any; // Add index signature to allow arbitrary properties
}

interface DeviceUpdateData {
  name: string;
  deviceType: DeviceType;
  status: DeviceStatus;
  serialNumber?: string;
  model?: string;
  manufacturer?: string;
  ipAddress?: string;
  macAddress?: string;
  firmwareVersion?: string;
  config?: DeviceConfig;
  ppeItems?: string[];
  filterId?: string;
}

interface ApiResponse<T = any> {
  data?: T;
  error?: {
    message: string;
    details?: string;
  };
}

// Create a single PrismaClient instance
const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  const { method } = req;

  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      case 'PUT':
        await handlePUT(req, res);
        break;
      case 'DELETE':
        await handleDELETE(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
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

// Get a specific device by ID
const handleGET = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) => {
  const { slug, zoneId, deviceId } = req.query;

  try {
    // Basic validation
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required' } });
    }

    if (!zoneId || typeof zoneId !== 'string') {
      return res.status(400).json({ error: { message: 'Zone ID is required' } });
    }

    if (!deviceId || typeof deviceId !== 'string') {
      return res.status(400).json({ error: { message: 'Device ID is required' } });
    }

    // Check authentication and authorization
    try {
      const teamMember = await throwIfNoTeamAccess(req, res);
      throwIfNotAllowed(teamMember, 'LOCATION', 'read');
    } catch (authError: any) {
      console.error('Authentication error:', authError);
      return res.status(401).json({
        error: { message: authError?.message || 'Authentication failed' },
      });
    }

    // Get the device with filterDevice relation included
    const device = await prisma.device.findUnique({
      where: { id: deviceId },
      include: {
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
        ppeItems: true,
        filterDevice: true, // Include filterDevice relation
      },
    });

    if (!device) {
      return res.status(404).json({ error: { message: 'Device not found' } });
    }

    // Check if the device belongs to the specified zone
    if (device.zoneId !== zoneId) {
      return res.status(400).json({
        error: { message: 'Device does not belong to the specified zone' },
      });
    }

    // Map ppeItems to an array of IDs if needed
    const formattedDevice = {
      ...device,
      ppeItems: device.ppeItems.map((item: any) => item.teamPPEItemId),
    };

    return res.status(200).json({ data: formattedDevice });
  } catch (error: any) {
    console.error('Error in handleGET:', error);
    return res.status(500).json({
      error: {
        message: 'Server error retrieving device',
        details: error?.message || 'Unknown error',
      },
    });
  }
};

// Update an existing device
const handlePUT = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) => {
  const { slug, zoneId, deviceId } = req.query;
  
  try {
    // Safely extract and validate request body
    if (!req.body || typeof req.body !== 'object') {
      return res.status(400).json({ error: { message: 'Invalid request body' } });
    }
    
    console.log('Request body:', req.body);
    
    // Type-safe extraction with defaults to prevent nulls
    const {
      name,
      deviceType,
      status,
      config = {},
      ppeItems = [],
      filterId,
      serialNumber = '',
      model = '',
      manufacturer = '',
      ipAddress = '',
      macAddress = '',
      firmwareVersion = '',
      ...otherFields
    } = req.body as DeviceUpdateData;

    // Basic validation with safety checks
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required' } });
    }

    if (!zoneId || typeof zoneId !== 'string') {
      return res.status(400).json({ error: { message: 'Zone ID is required' } });
    }

    if (!deviceId || typeof deviceId !== 'string') {
      return res.status(400).json({ error: { message: 'Device ID is required' } });
    }

    // Required field validation
    if (!name) {
      return res.status(400).json({ error: { message: 'Device name is required' } });
    }

    if (!deviceType) {
      return res.status(400).json({ error: { message: 'Device type is required' } });
    }

    if (!status) {
      return res.status(400).json({ error: { message: 'Device status is required' } });
    }

    // Check authentication and authorization - with safer error handling
    try {
      const teamMember = await throwIfNoTeamAccess(req, res);
      if (teamMember) {
        throwIfNotAllowed(teamMember, 'LOCATION', 'update');
      } else {
        return res.status(401).json({
          error: { message: 'Authentication failed - no team member found' }
        });
      }
    } catch (authError: any) {
      console.error('Authentication error:', authError);
      return res.status(401).json({
        error: { message: authError?.message || 'Authentication failed' }
      });
    }

    // Type-safe device update with explicit transaction error handling
    let updatedDevice;
    try {
      updatedDevice = await prisma.$transaction(async (prisma) => {
        // Build update data with type safety
        const updateData: {
          name: string;
          deviceType: DeviceType;
          status: DeviceStatus;
          serialNumber?: string;
          model?: string;
          manufacturer?: string;
          ipAddress?: string;
          macAddress?: string;
          firmwareVersion?: string;
          config: DeviceConfig;
          zoneId?: string;
        } = {
          name,
          deviceType,
          status,
          serialNumber,
          model,
          manufacturer,
          ipAddress,
          macAddress,
          firmwareVersion,
          config: config ? JSON.parse(JSON.stringify(config)) : {},
        };
        // Only update zoneId if present in request body
        if (typeof req.body.zoneId === 'string' && req.body.zoneId.length > 0) {
          updateData.zoneId = req.body.zoneId;
        }
        const device = await prisma.device.update({
          where: { id: deviceId },
          data: updateData,
          include: {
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
            filterDevice: true,
          },
        });

        if (!device) {
          throw new Error('Failed to update device record');
        }

        // Log the filter device handling data
        console.log('FilterDevice check:', {
          filterId, 
          hasExisting: !!device.filterDevice,
          existingFilterId: device.filterDevice?.filterId
        });

        // Handle filter device - create, update or delete with strong type checking
        if (filterId) {
          if (device.filterDevice) {
            // Only update if filterId actually changed
            if (device.filterDevice.filterId !== filterId) {
              // First check if the new filterId is already in use by another device
              const existingFilterDevice = await prisma.filterDevice.findUnique({
                where: { filterId },
              });
              
              if (existingFilterDevice && existingFilterDevice.deviceId !== deviceId) {
                throw new Error(`Filter ID "${filterId}" is already in use by another device`);
              }
              
              // Delete the old filter device and create a new one to avoid unique constraint issues
              await prisma.filterDevice.delete({
                where: { deviceId },
              });
              
              await prisma.filterDevice.create({
                data: {
                  filterId,
                  deviceId,
                },
              });
            }
            // If filterId is the same, no update needed
          } else {
            // Check if the filterId is already in use before creating
            const existingFilterDevice = await prisma.filterDevice.findUnique({
              where: { filterId },
            });
            
            if (existingFilterDevice) {
              throw new Error(`Filter ID "${filterId}" is already in use by another device`);
            }
            
            // Create new filter device if none exists
            await prisma.filterDevice.create({
              data: {
                filterId,
                deviceId,
              },
            });
          }
        } else if (device.filterDevice) {
          // Delete filter device if it exists but filterId is removed
          await prisma.filterDevice.delete({
            where: { deviceId },
          });
        }

        // Now handle PPE items - clear existing and add new ones
        if (Array.isArray(ppeItems)) {
          // Remove existing PPE items for this device
          await prisma.devicePPE.deleteMany({
            where: { deviceId },
          });

          // Add new PPE items
          for (const ppeItemId of ppeItems) {
            if (ppeItemId) {
              await prisma.devicePPE.create({
                data: {
                  deviceId,
                  teamPPEItemId: ppeItemId,
                },
              });
            }
          }
        }

        // Fetch the updated device with all relations
        const updatedDevice = await prisma.device.findUnique({
          where: { id: deviceId },
          include: {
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
            ppeItems: true,
            filterDevice: true,
          },
        });
        
        if (!updatedDevice) {
          throw new Error('Device not found after update');
        }
        
        return updatedDevice;
      });
    } catch (dbError: any) {
      console.error('Database transaction error:', dbError);
      return res.status(500).json({
        error: {
          message: 'Database error updating device',
          details: dbError?.message || 'Unknown database error'
        }
      });
    }

    if (!updatedDevice) {
      return res.status(404).json({ 
        error: { message: 'Device not found after update' }
      });
    }

    // Format the response safely with null checks
    const formattedDevice = {
      ...updatedDevice,
      ppeItems: updatedDevice.ppeItems?.map((item: any) => item.teamPPEItemId) || [],
    };
    
    // Log the response data before sending
    console.log('Sending response:', { data: formattedDevice });

    // Return strictly typed response
    return res.status(200).json({ data: formattedDevice });
  } catch (error: any) {
    console.error('Error in handlePUT:', error);
    // Ensure error response has consistent structure
    return res.status(500).json({
      error: {
        message: 'Server error updating device',
        details: error?.message || 'Unknown error'
      }
    });
  }
};

// Delete an existing device
const handleDELETE = async (
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) => {
  const { slug, zoneId, deviceId } = req.query;

  try {
    // Basic validation
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required' } });
    }

    if (!zoneId || typeof zoneId !== 'string') {
      return res.status(400).json({ error: { message: 'Zone ID is required' } });
    }

    if (!deviceId || typeof deviceId !== 'string') {
      return res.status(400).json({ error: { message: 'Device ID is required' } });
    }

    // Check authentication and authorization
    try {
      const teamMember = await throwIfNoTeamAccess(req, res);
      throwIfNotAllowed(teamMember, 'LOCATION', 'delete');
    } catch (authError: any) {
      console.error('Authentication error:', authError);
      return res.status(401).json({
        error: { message: authError?.message || 'Authentication failed' },
      });
    }

    // Delete the device
    await prisma.device.delete({
      where: { id: deviceId },
    });

    return res.status(200).json({ data: { message: 'Device deleted successfully' } });
  } catch (error: any) {
    console.error('Error in handleDELETE:', error);
    return res.status(500).json({
      error: {
        message: 'Server error deleting device',
        details: error?.message || 'Unknown error',
      },
    });
  }
};
