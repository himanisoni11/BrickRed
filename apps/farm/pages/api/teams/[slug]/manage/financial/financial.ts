import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient, AnimalEventType } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { throwIfNotAllowed } from '@/models/user';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET']);
        res.status(405).json({ error: { message: `Method ${method} Not Allowed` } });
    }
  } catch (error: any) {
    // Always return JSON, never HTML
    res.status(error.status || 500).json({ error: { message: error.message || 'Something went wrong' } });
  }
}

const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    let { slug } = req.query;
    if (Array.isArray(slug)) slug = slug[0];
    if (!slug || typeof slug !== 'string') {
      res.status(400).json({ error: { message: 'Team slug is required.' } });
      return;
    }

    const teamMember = await throwIfNoTeamAccess(req, res);
    if (!teamMember) {
      res.status(401).json({ error: { message: 'Authentication failed.' } });
      return;
    }
    throwIfNotAllowed(teamMember, 'LOCATION', 'read');

    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!team) {
      res.status(404).json({ error: { message: 'Team not found.' } });
      return;
    }

    // Fetch financial data
    // This would be replaced with actual financial queries in a real implementation
    // For now, we'll mock the data structure similar to what's expected by the components

    // Fetch animal events for financial calculations
    const animalEvents = await prisma.animalEvent.findMany({
      where: { 
        teamId: team.id,
        OR: [
          { cost: { not: null } },
          { revenue: { not: null } }
        ]
      },
      select: {
        id: true,
        eventType: true,
        eventDate: true,
        cost: true,
        revenue: true
      },
      orderBy: {
        eventDate: 'desc'
      },
      take: 500 // Limit to recent events
    });

    // Fetch overview stats
    const [animals, activeAnimals, pastures] = await Promise.all([
      prisma.animalHM.count({ where: { teamId: team.id } }),
      prisma.animalHM.count({ where: { teamId: team.id, status: 'Active' } }),
      prisma.pasture.findMany({
        where: { teamId: team.id },
        select: {
          id: true,
          name: true,
          sizeAcres: true,
          currentCapacity: true,
          maxCapacity: true,
          _count: {
            select: {
              animals: true
            }
          }
        }
      }),
    ]);

    // Calculate total pastures and average utilization
    const totalPastures = pastures.length;
    const totalCapacity = pastures.reduce((sum, p) => sum + (p.maxCapacity || 0), 0);
    const totalUtilization = pastures.reduce((sum, p) => {
      if (p.maxCapacity && p.currentCapacity) {
        return sum + (p.currentCapacity / p.maxCapacity) * 100;
      }
      return sum;
    }, 0);
    const averageUtilization = totalPastures > 0 ? totalUtilization / totalPastures : 0;

    // Calculate average weight
    const weightRecords = await prisma.weightRecord.findMany({
      where: {
        animal: {
          teamId: team.id,
          status: 'Active'
        }
      },
      orderBy: {
        recordDate: 'desc'
      },
      select: {
        weightLbs: true,
        animalId: true
      }
    });

    // Get the latest weight for each animal
    const latestWeights = new Map();
    weightRecords.forEach(record => {
      if (!latestWeights.has(record.animalId)) {
        latestWeights.set(record.animalId, record.weightLbs);
      }
    });

    const weights = Array.from(latestWeights.values());
    const averageWeight = weights.length > 0 
      ? Math.round(weights.reduce((sum, weight) => sum + weight, 0) / weights.length) 
      : 0;

    // Calculate monthly revenue and costs
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    
    const monthlyEvents = animalEvents.filter(event => 
      new Date(event.eventDate) >= startOfMonth
    );
    
    const monthlyRevenue = monthlyEvents.reduce((sum, event) => 
      sum + (event.revenue || 0), 0);
    
    const monthlyCosts = monthlyEvents.reduce((sum, event) => 
      sum + (event.cost || 0), 0);
    
    const monthlyProfit = monthlyRevenue - monthlyCosts;

    // Generate 6-month trend data
    type Trend = {
      month: string;
      revenue: number;
      costs: number;
      purchases: number;
      sales: number;
      births: number;
      treatments: number;
    };
    const trends: Trend[] = [];
    for (let i = 0; i < 6; i++) {
      const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
      
      const monthEvents = animalEvents.filter(event => {
        const eventDate = new Date(event.eventDate);
        return eventDate >= month && eventDate <= monthEnd;
      });
      
      const monthRevenue = monthEvents.reduce((sum, event) => 
        sum + (event.revenue || 0), 0);
      
      const monthCosts = monthEvents.reduce((sum, event) => 
        sum + (event.cost || 0), 0);
      
      const purchases = monthEvents.filter(e => e.eventType === 'PURCHASE').length;
      const sales = monthEvents.filter(e => e.eventType === 'SALE').length;
      const births = monthEvents.filter(e => e.eventType === 'BIRTH').length;
      const treatments = monthEvents.filter(e => 
        ['VACCINATION', 'TREATMENT', 'PROCEDURE'].includes(e.eventType)
      ).length;
      
      trends.unshift({
        month: month.toLocaleString('default', { month: 'short' }),
        revenue: monthRevenue,
        costs: monthCosts,
        purchases,
        sales,
        births,
        treatments
      });
    }

    // Format pasture data for component
    const pastureAnalytics = pastures.map(p => ({
      id: p.id,
      name: p.name,
      currentAnimals: p._count.animals,
      maxCapacity: p.maxCapacity || 0,
      utilizationRate: p.maxCapacity 
        ? Math.min(100, (p._count.animals / p.maxCapacity) * 100) 
        : 0,
      sizeAcres: p.sizeAcres || 0
    }));

    // Build financial response
    const financial = {
      overview: {
        totalAnimals: animals,
        activeAnimals,
        totalPastures,
        averageWeight,
        monthlyRevenue,
        monthlyCosts,
        monthlyProfit,
        averageUtilization, // Add this field to match the updated interface
      },
      financial: {
        monthlyRevenue,
        monthlyCosts,
        monthlyProfit,
        trends
      },
      pastures: {
        averageUtilization,
        totalCapacity,
        analytics: pastureAnalytics
      }
    };

    res.status(200).json({ data: { financial } });
  } catch (error: any) {
    // Always return JSON, never HTML
    res.status(500).json({ error: { message: error.message || 'Internal server error' } });
  }
};
