import { NextApiRequest, NextApiResponse } from 'next';
import { prisma } from 'lib/prisma';
import { getTeam } from 'models/team';
import { throwIfNoTeamAccess } from 'models/team';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    const { method } = req;

    if (method !== 'GET') {
      res.setHeader('Allow', ['GET']);
      return res.status(405).json({ error: `Method ${method} not allowed` });
    }

    const { slug } = req.query;

    if (typeof slug !== 'string') {
      return res.status(400).json({ error: 'Invalid team slug' });
    }

    console.log('Analytics API - Processing for team slug:', slug);

    const team = await getTeam({ slug });
    
    if (!team) {
      return res.status(404).json({ error: 'Team not found' });
    }

    console.log('Analytics API - Found team:', team.id);

    await throwIfNoTeamAccess(req, res);

    // Fetch analytics data
    const analytics = await getAnalyticsData(team.id);

    console.log('Analytics API - Data fetched successfully', {
      totalAnimals: analytics.overview.totalAnimals,
      totalPastures: analytics.overview.totalPastures
    });

    return res.status(200).json(analytics);
  } catch (error: any) {
    console.error('Analytics API error:', error);
    return res.status(500).json({ 
      error: error.message || 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
}

async function getAnalyticsData(teamId: string) {
  console.log('Getting analytics data for team:', teamId);
  
  // Get current date for calculations
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  // Fetch all animals for the team
  const animals = await prisma.animalHM.findMany({
    where: { teamId },
    include: {
      events: {
        where: {
          eventDate: {
            gte: startOfYear
          }
        }
      },
      healthRecords: {
        where: {
          recordDate: {
            gte: startOfYear
          }
        }
      },
      weightRecords: {
        orderBy: {
          recordDate: 'desc'
        },
        take: 1
      },
      breed: true
    }
  });

  console.log('Found animals:', animals.length);

  // Fetch all pastures and count animals per pasture
  const pastures = await prisma.pasture.findMany({
    include: {
      _count: {
        select: {
          animals: {
            where: {
              teamId
            }
          }
        }
      }
    }
  });

  console.log('Found pastures:', pastures.length);

  // Calculate overview metrics
  const totalAnimals = animals.length;
  const activeAnimals = animals.filter(a => a.status === 'Active').length;
  const totalPastures = pastures.length;

  // Calculate financial metrics
  const thisMonthEvents = animals.flatMap(a => 
    a.events.filter(e => e.eventDate >= startOfMonth)
  );
  
  const thisYearEvents = animals.flatMap(a => a.events);

  const monthlyRevenue = thisMonthEvents.reduce((sum, event) => 
    sum + (event.revenue || 0), 0
  );
  
  const monthlyCosts = thisMonthEvents.reduce((sum, event) => 
    sum + (event.cost || 0), 0
  );

  const yearlyRevenue = thisYearEvents.reduce((sum, event) => 
    sum + (event.revenue || 0), 0
  );

  const yearlyCosts = thisYearEvents.reduce((sum, event) => 
    sum + (event.cost || 0), 0
  );

  // Calculate average weight
  const animalsWithWeight = animals.filter(a => a.weightRecords.length > 0);
  const averageWeight = animalsWithWeight.length > 0 
    ? animalsWithWeight.reduce((sum, a) => sum + (a.weightRecords[0]?.weightLbs || 0), 0) / animalsWithWeight.length
    : 0;

  // Calculate pasture utilization
  const pastureAnalytics = pastures.map(pasture => ({
    id: pasture.id,
    name: pasture.name,
    currentAnimals: pasture._count.animals,
    maxCapacity: pasture.maxCapacity || 0,
    utilizationRate: pasture.maxCapacity ? 
      (pasture._count.animals / pasture.maxCapacity) * 100 : 0,
    sizeAcres: pasture.sizeAcres || 0
  }));

  // Calculate event trends (last 6 months)
  const eventTrends: {
    month: string;
    purchases: number;
    sales: number;
    births: number;
    treatments: number;
    revenue: number;
    costs: number;
  }[] = [];
  
  for (let i = 5; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    
    const monthEvents = thisYearEvents.filter(e => 
      e.eventDate >= monthStart && e.eventDate <= monthEnd
    );

    eventTrends.push({
      month: monthStart.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      purchases: monthEvents.filter(e => e.eventType === 'PURCHASE').length,
      sales: monthEvents.filter(e => e.eventType === 'SALE').length,
      births: monthEvents.filter(e => e.eventType === 'BIRTH').length,
      treatments: monthEvents.filter(e => e.eventType === 'TREATMENT').length,
      revenue: monthEvents.reduce((sum, e) => sum + (e.revenue || 0), 0),
      costs: monthEvents.reduce((sum, e) => sum + (e.cost || 0), 0)
    });
  }

  // Calculate health metrics
  const healthRecords = animals.flatMap(a => a.healthRecords);
  const vaccinationCount = healthRecords.filter(h => h.type === 'Vaccination').length;
  const treatmentCount = healthRecords.filter(h => h.type === 'Treatment').length;

  // Calculate breed distribution
  const breedDistribution = animals.reduce((acc, animal) => {
    const breedName = animal.breed?.name || 'Unknown';
    acc[breedName] = (acc[breedName] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return {
    overview: {
      totalAnimals,
      activeAnimals,
      totalPastures,
      averageWeight: Math.round(averageWeight),
      monthlyRevenue,
      monthlyCosts,
      monthlyProfit: monthlyRevenue - monthlyCosts
    },
    financial: {
      monthlyRevenue,
      monthlyCosts,
      monthlyProfit: monthlyRevenue - monthlyCosts,
      yearlyRevenue,
      yearlyCosts,
      yearlyProfit: yearlyRevenue - yearlyCosts,
      trends: eventTrends
    },
    pastures: {
      analytics: pastureAnalytics,
      totalCapacity: pastures.reduce((sum, p) => sum + (p.maxCapacity || 0), 0),
      averageUtilization: pastureAnalytics.length > 0 
        ? pastureAnalytics.reduce((sum, p) => sum + p.utilizationRate, 0) / pastureAnalytics.length
        : 0
    },
    health: {
      vaccinationCount,
      treatmentCount,
      healthScore: Math.max(0, 100 - (treatmentCount / Math.max(activeAnimals, 1)) * 10)
    },
    demographics: {
      breedDistribution,
      ageDistribution: {
        calves: animals.filter(a => {
          const ageInMonths = (now.getTime() - a.dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30);
          return ageInMonths < 12;
        }).length,
        yearlings: animals.filter(a => {
          const ageInMonths = (now.getTime() - a.dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30);
          return ageInMonths >= 12 && ageInMonths < 24;
        }).length,
        adults: animals.filter(a => {
          const ageInMonths = (now.getTime() - a.dateOfBirth.getTime()) / (1000 * 60 * 60 * 24 * 30);
          return ageInMonths >= 24;
        }).length
      },
      sexDistribution: {
        male: animals.filter(a => a.sex === 'Male').length,
        female: animals.filter(a => a.sex === 'Female').length
      }
    }
  };
}