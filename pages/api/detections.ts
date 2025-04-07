import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { subMinutes, formatDistanceToNow } from 'date-fns';

const prisma = new PrismaClient();

interface Detection {
  id: string;
  timestamp: string;
  timeAgo: string;
  zone: string;
  camera: string;
  eventType: 'Helmet Missing' | 'Vest Missing' | 'Gloves Missing' | 'Safety Glasses Missing' | 'All PPE Compliant';
  image: string;
  personId: string;
  severity: 'high' | 'medium' | 'low' | 'none';
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<Detection[] | { error: string }>
) {
  if (req.method === 'GET') {
    try {
      const { sortBy = 'time', order = 'desc' } = req.query;
      
      // In a real application, this would query the database for actual detections
      // For now, we'll generate simulated data
      
      // Event types with their severity levels
      const eventTypes: Array<{type: Detection['eventType'], severity: Detection['severity']}> = [
        { type: 'Helmet Missing', severity: 'high' },
        { type: 'Vest Missing', severity: 'high' },
        { type: 'Gloves Missing', severity: 'medium' },
        { type: 'Safety Glasses Missing', severity: 'medium' },
        { type: 'All PPE Compliant', severity: 'none' }
      ];
      
      // Generate detection entries
      const detections: Detection[] = [];
      for (let i = 0; i < 25; i++) {
        // Generate a random time within the last 24 hours
        const minutesAgo = Math.floor(Math.random() * 1440); // up to 24 hours ago
        const timestamp = subMinutes(new Date(), minutesAgo);
        const timeAgo = formatDistanceToNow(timestamp, { addSuffix: true });
        
        // Assign a zone and camera
        const zoneIndex = Math.floor(Math.random() * 3);
        const zoneName = `Zone ${String.fromCharCode(65 + zoneIndex)}`; // Zone A, B, C
        const cameraNumber = Math.floor(Math.random() * 4) + 1; // 1-4 for each zone
        
        // Select event type - more probability of violations than compliant
        const eventTypeIndex = Math.random() > 0.3 ? Math.floor(Math.random() * 4) : 4;
        const selectedEvent = eventTypes[eventTypeIndex];
        
        detections.push({
          id: `det-${i+1}`,
          timestamp: timestamp.toISOString(),
          timeAgo,
          zone: zoneName,
          camera: `Camera ${zoneIndex * 4 + cameraNumber}`,
          eventType: selectedEvent.type,
          severity: selectedEvent.severity,
          image: `/images/detection-placeholder-${Math.floor(Math.random() * 3) + 1}.jpg`,
          personId: `W${10000 + Math.floor(Math.random() * 90000)}`
        });
      }
      
      // Apply sorting based on request parameters
      const sortedDetections = detections.sort((a, b) => {
        let comparison = 0;
        
        // Implement sorting logic based on sortBy parameter
        switch (sortBy) {
          case 'time':
            comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
            break;
          case 'zone':
            comparison = a.zone.localeCompare(b.zone);
            break;
          case 'camera':
            comparison = a.camera.localeCompare(b.camera);
            break;
          case 'eventType':
            comparison = a.eventType.localeCompare(b.eventType);
            break;
          case 'severity':
            // Custom severity order: high > medium > low > none
            const severityOrder = { high: 3, medium: 2, low: 1, none: 0 };
            comparison = severityOrder[a.severity] - severityOrder[b.severity];
            break;
          default:
            comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
        }
        
        return order === 'asc' ? comparison : -comparison;
      });
      
      res.status(200).json(sortedDetections);
    } catch (error) {
      console.error('Error fetching detections:', error);
      res.status(500).json({ error: 'Failed to fetch detections' });
    } finally {
      await prisma.$disconnect();
    }
  } else {
    res.setHeader('Allow', ['GET']);
    res.status(405).json({ error: `Method ${req.method} Not Allowed` });
  }
}
