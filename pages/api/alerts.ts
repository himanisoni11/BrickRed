import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

interface Alert {
  id: number;
  type: string;
  message?: string;
  location: string;
  user: string;
  time: string;
  severity: 'low' | 'medium' | 'high';
}

// Simulated alerts data (in real app, this would come from database)
const generateAlerts = (): Alert[] => {
  const alertTypes = [
    'Helmet Missing',
    'Vest Missing',
    'Safety Glasses Missing',
    'PPE Violation',
    'Multiple Violations'
  ];
  
  const locations = [
    'North Zone',
    'South Zone',
    'East Zone',
    'West Zone'
  ];
  
  const users = [
    'Worker A123',
    'Worker B456',
    'Worker C789',
    'Worker D012'
  ];
  
  const times = [
    '2 min ago',
    '5 min ago',
    '10 min ago',
    '15 min ago',
    '30 min ago',
    '1 hour ago'
  ];
  
  const severities: Alert['severity'][] = ['low', 'medium', 'high'];
  
  return Array.from({ length: 10 }).map((_, idx) => ({
    id: idx + 1,
    type: alertTypes[Math.floor(Math.random() * alertTypes.length)],
    location: locations[Math.floor(Math.random() * locations.length)],
    user: users[Math.floor(Math.random() * users.length)],
    time: times[Math.floor(Math.random() * times.length)],
    severity: severities[Math.floor(Math.random() * severities.length)]
  }));
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Alert[] | { error: string }>
) {
  if (req.method === 'GET') {
    try {
      // In a real application, this would query the database for actual alerts
      // For now, we'll generate simulated data
      const alerts = generateAlerts();
      
      res.status(200).json(alerts);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      res.status(500).json({ error: 'Failed to fetch alerts' });
    } finally {
      await prisma.$disconnect();
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
