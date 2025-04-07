import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method === 'GET') {
    try {
      // Count all devices by status
      const totalCameras = await prisma.device.count({
        where: { deviceType: 'CAMERA' }
      });
      
      const onlineCameras = await prisma.device.count({
        where: { 
          deviceType: 'CAMERA',
          status: 'ONLINE'
        }
      });
      
      // Count all zones
      const zoneCount = await prisma.zone.count();
      
      res.status(200).json({
        cameras: {
          total: totalCameras,
          online: onlineCameras,
          offline: totalCameras - onlineCameras
        },
        zones: zoneCount
      });
    } catch (error) {
      console.error('Error fetching device status summary:', error);
      res.status(500).json({ error: 'Failed to fetch status summary' });
    } finally {
      await prisma.$disconnect();
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
