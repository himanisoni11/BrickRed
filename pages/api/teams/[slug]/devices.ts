import type { NextApiRequest, NextApiResponse } from 'next';
import { DeviceType, PrismaClient } from '@prisma/client';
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
      error: { message, stack: process.env.NODE_ENV !== 'production' ? error.stack : undefined }
    });
  } finally {
    await prisma.$disconnect().catch(e => console.error('Error disconnecting from database:', e));
  }
}

// Get devices with pagination and filtering
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  const { slug } = req.query;
  
  // Parse query parameters
  const page = parseInt(req.query.page as string) || 1;
  const pageSize = parseInt(req.query.pageSize as string) || 8;
  const locationFilter = req.query.location as string;
  const zoneFilter = req.query.zone as string;
  
  // Handle zone IDs with special care
  let zoneIds: string[] = [];
  try {
    if (req.query.zoneIds) {
      zoneIds = (req.query.zoneIds as string).split(',').filter(Boolean);
    }
  } catch (error) {
    console.error('Error parsing zoneIds:', error);
  }
  
  console.log('Request query parameters:', { 
    slug, page, pageSize, locationFilter, zoneFilter, zoneIds 
  });
  
  try {
    // Basic validation
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required' } });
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
    
    // Get the team ID from the slug
    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true }
    });
    
    if (!team) {
      return res.status(404).json({ error: { message: 'Team not found' } });
    }
    
    // Use a simplified approach for the where clause
    // Start with the base query - always filter by CAMERA device type and team slug
    let whereClause: any = {
      deviceType: DeviceType.CAMERA,
      zone: {
        location: {
          team: { slug }
        }
      }
    };
    
    // If location filter is specified and not 'All', add it to the where clause
    if (locationFilter && locationFilter !== 'All') {
      whereClause.zone.location.name = locationFilter;
    }
    
    // If zone filter is specified and not 'All', add it to the where clause
    if (zoneFilter && zoneFilter !== 'All') {
      whereClause.zone.name = zoneFilter;
    }
    
    // If zone IDs are specified, use them - but be careful with empty arrays
    if (zoneIds.length > 0) {
      whereClause.zoneId = { in: zoneIds };
    }
    
    console.log('Final where clause:', JSON.stringify(whereClause, null, 2));
    
    try {
      // Get total count for pagination
      const totalCount = await prisma.device.count({
        where: whereClause
      });
      
      // Get paginated devices
      const devices = await prisma.device.findMany({
        where: whereClause,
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
                  name: true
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
      
      // Calculate total pages
      const totalPages = Math.ceil(totalCount / pageSize);
      
      console.log(`Found ${devices.length} devices out of ${totalCount} total`);
      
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
      console.error('Database query error:', dbError);
      return res.status(500).json({ 
        error: { message: 'Database query failed', details: dbError.message } 
      });
    }
  } catch (error: any) {
    console.error('Unexpected error in handleGET:', error);
    return res.status(500).json({ 
      error: { message: 'Server error handling the request', details: error.message } 
    });
  }
};
