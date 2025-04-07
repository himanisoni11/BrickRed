import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface ComplianceData {
  overall: number;
  hardHat: number;
  vest: number;
  safetyGlasses: number;
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ComplianceData | { error: string }>
) {
  if (req.method === 'GET') {
    try {
      // In a real application, this would query the database for actual compliance data
      // For now, we'll return simulated data
      
      // TODO: Replace with actual database queries when they're implemented
      const complianceData: ComplianceData = {
        overall: 87.5,
        hardHat: 92.3,
        vest: 85.7,
        safetyGlasses: 78.4
      };
      
      res.status(200).json(complianceData);
    } catch (error) {
      console.error('Error fetching compliance data:', error);
      res.status(500).json({ error: 'Failed to fetch compliance data' });
    } finally {
      await prisma.$disconnect();
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
