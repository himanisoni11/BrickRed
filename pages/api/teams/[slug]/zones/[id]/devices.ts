import type { NextApiRequest, NextApiResponse } from 'next';
import { DeviceType, PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';

// Create a single PrismaClient instance for the entire file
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
      case 'POST':
        await handlePOST(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST']);
        res.status(405).json({
          error: { message: `Method ${method} Not Allowed` },
        });
    }
  } catch (error: any) {
    console.error('Error in API handler:', error);
    const message = error.message || 'Something went wrong';
    const status = error.status || 500;

    res.status(status).json({ 
      error: { message, stack: process.env.NODE_ENV !== 'production' ? error.stack : undefined }
    });
  } finally {
    await prisma.$disconnect().catch(e => console.error('Error disconnecting from database:', e));
  }
}

// Get devices for a zone with pagination support
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  const { slug, id } = req.query;
  
  // Parse pagination parameters
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 8;
  
  try {
    // Basic validation
    if (!id || typeof id !== 'string') {
      return res.status(400).json({ error: 'Zone ID is required' });
    }
    
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: 'Team slug is required' });
    }
    
    // Try authentication separately to catch specific auth errors
    try {
      const teamMember = await throwIfNoTeamAccess(req, res);
      throwIfNotAllowed(teamMember, 'LOCATION', 'read');
    } catch (authError: any) {
      console.error('Authentication/authorization error:', authError);
      return res.status(authError.status || 401).json({ 
        error: { message: authError.message || 'Authentication failed' } 
      });
    }
    
    // Try database query separately
    try {
      // First, get total count for pagination
      const totalCount = await prisma.device.count({
        where: {
          zoneId: id,
          deviceType: DeviceType.CAMERA
        }
      });
      
      // Then get paginated devices with explicit selection of all needed fields
      const devices = await prisma.device.findMany({
        where: {
          zoneId: id,
          deviceType: DeviceType.CAMERA
        },
        select: {
          id: true,
          name: true,
          status: true,
          ipAddress: true,
          config: true,
          zone: {
            select: {
              id: true,
              name: true,
              location: {
                select: {
                  id: true,
                  name: true // Make sure this field is explicitly selected
                }
              }
            }
          }
        },
        orderBy: {
          name: 'asc'
        },
        skip: (page - 1) * pageSize,
        take: pageSize
      });
      
      // Always log the first device structure for debugging
      // if (devices.length > 0) {
      //   console.log('API Response - Sample device structure:', JSON.stringify(devices[0], null, 2));
      // } else {
      //   console.log('API Response - No devices returned');
      // }
      
      // Calculate total pages
      const totalPages = Math.ceil(totalCount / pageSize);
      
      return res.status(200).json({
        data: devices,
        meta: {
          totalCount,
          currentPage: page,
          pageSize,
          totalPages
        }
      });
    } catch (dbError: any) {
      console.error('Database error:', dbError);
      return res.status(500).json({ 
        error: { message: 'Failed to fetch devices from database', details: dbError.message }
      });
    }
  } catch (error: any) {
    console.error('Unexpected error in handleGET:', error);
    throw error;  // Let the main handler catch and format this error
  }
};

// Create a new device for a zone
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  const { slug, id: zoneId } = req.query;
  const deviceData = req.body;
  
  try {
    // Basic validation
    if (!zoneId || typeof zoneId !== 'string') {
      return res.status(400).json({ error: { message: 'Zone ID is required' } });
    }
    
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required' } });
    }
    
    // Check if zone exists
    const zone = await prisma.zone.findUnique({
      where: { id: zoneId },
      include: { location: true }
    });

    if (!zone) {
      return res.status(404).json({ error: { message: 'Zone not found' } });
    }
    
    // Authentication and authorization check
    try {
      const teamMember = await throwIfNoTeamAccess(req, res);
      throwIfNotAllowed(teamMember, 'LOCATION', 'create');
    } catch (authError: any) {
      return res.status(authError.status || 401).json({ 
        error: { message: authError.message || 'Authorization failed' } 
      });
    }
    
    // Validate required device data
    if (!deviceData.name) {
      return res.status(400).json({ error: { message: 'Device name is required' } });
    }
    
    if (!deviceData.deviceType) {
      return res.status(400).json({ error: { message: 'Device type is required' } });
    }
    
    // Ensure device type is valid for Prisma enum
    if (!Object.values(DeviceType).includes(deviceData.deviceType)) {
      return res.status(400).json({ 
        error: { message: `Invalid device type. Must be one of: ${Object.values(DeviceType).join(', ')}` } 
      });
    }
    
    // Create device in database
    const device = await prisma.device.create({
      data: {
        name: deviceData.name,
        deviceType: deviceData.deviceType as DeviceType,
        serialNumber: deviceData.serialNumber || null,
        model: deviceData.model || null,
        manufacturer: deviceData.manufacturer || null,
        ipAddress: deviceData.ipAddress || null,
        macAddress: deviceData.macAddress || null,
        firmwareVersion: deviceData.firmwareVersion || null,
        status: deviceData.status || 'OFFLINE',
        config: deviceData.config || {},
        zoneId: zoneId
      }
    });
    
    return res.status(201).json({
      success: true,
      data: device
    });
  } catch (error: any) {
    console.error('Error creating device:', error);
    return res.status(error.status || 500).json({ 
      error: { message: error.message || 'Failed to create device' } 
    });
  }
};
