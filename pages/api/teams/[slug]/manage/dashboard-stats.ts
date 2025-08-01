import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient, AnimalEventType } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';

const prisma = new PrismaClient();

// Define proper type for dashboard stats
interface DashboardStats {
  animals: {
    total: number;
    activeCount: number;
    maleCount: number;
    femaleCount: number;
<<<<<<< HEAD
    byClassification?: Record<string, number>;
    calvesBreakdown?: { male: number; female: number };
    stockersBreakdown?: { male: number; female: number };
=======
>>>>>>> deployment-farm
  };
  breeds: {
    total: number;
  };
  herds: {
    total: number;
    items: Array<{
      id: string;
      name: string;
    }>;
  };
  breeding: {
    total: number;
    confirmedPregnancies: number;
    upcomingBirths: Array<{
      id: string;
      pregnancyStatus: string | null;
      expectedCalvingDate: Date | null;
      calvingDate: Date | null;
    }>;
  };
  health: {
    total: number;
    vaccinations: number;
    recentTreatments: number;
    recentHealthEvents: Array<{
      id: string;
      recordType: string;
      date: Date | string;
      description: string;
    }>;
  };
  weights: {
    total: number;
    byType: {
      Birth: number;
      Weaning: number;
      Yearling: number;
      Standard: number;
    };
  };
  medications: {
    total: number;
    lowMedications: Array<{
      id: string;
      name: string;
      inventory: number;
      type: string | null;
    }>;
  };
  pastures: {
    total: number;
    items: Array<{
      id: string;
      name: string;
      currentCapacity: number;
      maxCapacity: number;
    }>;
  };
  events: {
    total: number;
    recent: number;
    byType: {
      [key in AnimalEventType]?: number;
    };
  };
}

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
        res
          .status(405)
          .json({ error: { message: `Method ${method} Not Allowed` } });
    }
  } catch (error: any) {
    res
      .status(error.status || 500)
      .json({ error: { message: error.message || 'Something went wrong' } });
  }
}

// Get dashboard stats for a team
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    let { slug } = req.query;
    if (Array.isArray(slug)) slug = slug[0];
    if (!slug || typeof slug !== 'string') {
      return res
        .status(400)
        .json({ error: { message: 'Team slug is required.' } });
    }

    const teamMember = await throwIfNoTeamAccess(req, res);
    if (!teamMember)
      return res
        .status(401)
        .json({ error: { message: 'Authentication failed.' } });
    throwIfNotAllowed(teamMember, 'LOCATION', 'read');

    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!team)
      return res.status(404).json({ error: { message: 'Team not found.' } });

    // Calculate all necessary stats in parallel
    const [
      animals,
      breeds,
      herds,
      pastures,
      healthRecords,
      medications,
      weightRecords,
      breedingRecords,
<<<<<<< HEAD
      animalEvents
=======
      animalEvents // Add animal events query
>>>>>>> deployment-farm
    ] = await Promise.all([
      // Get all animals (no pagination) - include classification and sex
      prisma.animalHM.findMany({
        where: { teamId: team.id },
        select: {
          id: true,
          status: true,
          sex: true,
          classification: true
        }
      }),
      
      // Get breed count - breeds don't have teamId in the schema
      prisma.breed.count(),
      
      // Get herds
      prisma.herd.findMany({ 
        where: { teamId: team.id },
        select: {
          id: true,
          name: true
        }
      }),
      
      // Get pastures - pastures don't have teamId in the schema
      prisma.pasture.findMany({
        select: {
          id: true,
          name: true,
        }
      }),
      
      // Get health records - filter by teamId indirectly through animal relation
      prisma.healthRecord.findMany({
        where: {
          animal: {
            teamId: team.id
          }
        },
        select: {
          id: true,
          type: true, // correct field name is 'type', not 'recordType'
          recordDate: true, // correct field name is 'recordDate', not 'date'
          diagnosis: true, // use diagnosis instead of description
          notes: true // adding notes field
        },
        orderBy: { recordDate: 'desc' } // use recordDate instead of date
      }),
      
      // Get medications - update select to include more fields
      prisma.medication.findMany({
        where: { teamId: team.id },
        select: {
          id: true,
          name: true,
          inventory: true,
          type: true,
          expirationDate: true
        }
      }),
      
      // Get weight records - filter by teamId indirectly through animal relation
      prisma.weightRecord.findMany({
        where: {
          animal: {
            teamId: team.id
          }
        },
        select: {
          id: true,
          recordDate: true, // Schema uses recordDate not recordType
          weightLbs: true
        }
      }),
      
      // Get breeding records - update to include more relevant fields
      prisma.breedingRecord.findMany({
        where: {
          cow: {
            teamId: team.id
          }
        },
        select: {
          id: true,
          pregnancyStatus: true,
          expectedCalvingDate: true,
          calvingDate: true  // Add calvingDate field to filter delivered calves
        }
      }),
      
      // Get animal events for the team
      prisma.animalEvent.findMany({
        where: { teamId: team.id },
        select: {
          id: true,
          eventType: true,
          eventDate: true
        }
      })
    ]);

    // Process data for dashboard stats
    const activeCount = animals.filter(a => a.status === 'Active').length;
    const maleCount = animals.filter(a => a.sex === 'Male').length;
    const femaleCount = animals.filter(a => a.sex === 'Female').length;
    
    // Calculate classification breakdowns
    const byClassification = animals.reduce((acc, animal) => {
      const classification = (animal.classification || 'UNCLASSIFIED').toUpperCase();
      acc[classification] = (acc[classification] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Calculate calves breakdown by sex
    const calves = animals.filter(a => (a.classification || '').toUpperCase() === 'CALF');
    const calvesBreakdown = {
      male: calves.filter(a => a.sex === 'Male').length,
      female: calves.filter(a => a.sex === 'Female').length
    };

    // Calculate stockers breakdown by sex
    const stockers = animals.filter(a => (a.classification || '').toUpperCase() === 'STOCKER');
    const stockersBreakdown = {
      male: stockers.filter(a => a.sex === 'Male').length,
      female: stockers.filter(a => a.sex === 'Female').length
    };

    // Improved low medications logic (inventory < 5)
    const lowMedications = medications
      .filter(med => {
        // Consider as low stock if inventory is explicitly less than 5 (not null or undefined)
        return typeof med.inventory === 'number' && med.inventory < 5;
      })
      .map(med => ({
        id: med.id,
        name: med.name,
        inventory: med.inventory || 0,
        type: med.type
      }))
      .slice(0, 5);  // Just return top 5 for dashboard
    
    // Improved upcoming births (next 30 days)
    const today = new Date();
    const thirtyDaysLater = new Date(today);
    thirtyDaysLater.setDate(today.getDate() + 30);
    
    const upcomingBirths = breedingRecords.filter(record => {
      // Include only if:
      // 1. Has expected calving date
      // 2. Expected date is in the next 30 days
      // 3. Status is confirmed pregnant
      // 4. Hasn't delivered yet (no calvingDate)
      if (!record.expectedCalvingDate) return false;
      if (record.calvingDate) return false; // Already delivered
      if (record.pregnancyStatus !== 'Pregnant') return false; // Only confirmed pregnancies
      
      const calvingDate = new Date(record.expectedCalvingDate);
      return calvingDate >= today && calvingDate <= thirtyDaysLater;
    });
    
    // Recent health events - use recordDate instead of date
    let recentHealthEvents = healthRecords
      .sort((a, b) => new Date(b.recordDate).getTime() - new Date(a.recordDate).getTime())
      .slice(0, 6)
      .map(event => ({
        id: event.id,
        recordType: event.type, // map from type to recordType for frontend compatibility
        date: event.recordDate, // map from recordDate to date for frontend compatibility
        description: (event.diagnosis || event.notes || '') // ensure description is always a string
      }));
    
    // Instead, we'll categorize by weight ranges or another method
    const weightTypes = {
      Birth: weightRecords.filter(r => r.weightLbs < 100).length, // Example: classify by weight ranges
      Weaning: weightRecords.filter(r => r.weightLbs >= 100 && r.weightLbs < 500).length,
      Yearling: weightRecords.filter(r => r.weightLbs >= 500 && r.weightLbs < 800).length,
      Standard: weightRecords.filter(r => r.weightLbs >= 800).length
    };
    
    // Confirmed pregnancies
    const confirmedPregnancies = breedingRecords.filter(r => 
      r.pregnancyStatus === 'Pregnant'
    ).length;
    
    // Recent treatments (last 30 days)
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    const recentTreatments = healthRecords.filter(r => {
      const recordDate = new Date(r.recordDate); // use recordDate instead of date
      return recordDate >= thirtyDaysAgo;
    }).length;

    // Process events data
    const sevenDaysAgo = new Date(today);
    sevenDaysAgo.setDate(today.getDate() - 7);
    
    // Count recent events (last 7 days) with proper null check
    const recentEvents = animalEvents?.filter(event => {
      if (!event.eventDate) return false;
      const eventDate = new Date(event.eventDate);
      return eventDate >= sevenDaysAgo;
    }).length || 0;
<<<<<<< HEAD

    // Count events by type using AnimalEventType from schema
    const eventsByType: { [key in AnimalEventType]?: number } = {};
    Object.values(AnimalEventType).forEach(type => {
      eventsByType[type] = 0;
    });
    if (Array.isArray(animalEvents)) {
      animalEvents.forEach(event => {
        if (event && event.eventType) {
          const eventType = event.eventType as AnimalEventType;
          if (Object.values(AnimalEventType).includes(eventType)) {
            eventsByType[eventType] = (eventsByType[eventType] || 0) + 1;
=======
    
    // Count events by type with improved error handling
    const eventsByType: { [key in AnimalEventType]?: number } = {};
    
    // Initialize all event types with 0 to ensure they exist in the result
    Object.values(AnimalEventType).forEach(type => {
      eventsByType[type] = 0;
    });
    
    // Then count actual events
    if (Array.isArray(animalEvents)) {
      animalEvents.forEach(event => {
        if (event && event.eventType) {
          try {
            const eventType = event.eventType as AnimalEventType;
            if (Object.values(AnimalEventType).includes(eventType)) {
              eventsByType[eventType] = (eventsByType[eventType] || 0) + 1;
            }
          } catch (err) {
            console.error('Error processing event type:', event.eventType);
>>>>>>> deployment-farm
          }
        }
      });
    }

    // Build the dashboard stats response
    const dashboardStats: DashboardStats = {
      animals: {
        total: animals.length,
        activeCount,
        maleCount,
        femaleCount,
        byClassification,
        calvesBreakdown,
        stockersBreakdown
      },
      breeds: {
        total: breeds
      },
      herds: {
        total: herds.length,
        items: herds
      },
      breeding: {
        total: breedingRecords.length,
        confirmedPregnancies,
        upcomingBirths
      },
      health: {
        total: healthRecords.length,
        vaccinations: healthRecords.filter(r => r.type === 'Vaccination').length,
        recentTreatments,
        recentHealthEvents
      },
      weights: {
        total: weightRecords.length,
        byType: weightTypes
      },
      medications: {
        total: medications.length,
        lowMedications
      },
      pastures: {
        total: pastures.length,
        items: pastures.slice(0, 3).map(pasture => ({
          ...pasture,
          currentCapacity: 0,
          maxCapacity: 0
        }))
      },
      events: {
        total: Array.isArray(animalEvents) ? animalEvents.length : 0,
        recent: recentEvents,
<<<<<<< HEAD
        byType: eventsByType // <-- now correctly populated
=======
        byType: eventsByType
>>>>>>> deployment-farm
      }
    };
    
    res.status(200).json({ data: dashboardStats });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: { message: error.message || 'Internal server error' } });
  }
};