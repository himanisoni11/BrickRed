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
    res.status(error.status || 500).json({ error: { message: error.message || 'Something went wrong' } });
  }
}

const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    let { slug } = req.query;
    if (Array.isArray(slug)) slug = slug[0];
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required.' } });
    }

    const teamMember = await throwIfNoTeamAccess(req, res);
    if (!teamMember)
      return res.status(401).json({ error: { message: 'Authentication failed.' } });
    throwIfNotAllowed(teamMember, 'LOCATION', 'read');

    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!team)
      return res.status(404).json({ error: { message: 'Team not found.' } });

    // Fetch breeding records
    const breedingRecords = await prisma.breedingRecord.findMany({
      where: {
        cow: {
          teamId: team.id
        }
      },
      select: {
        id: true,
        pregnancyStatus: true
      }
    });
    const breedingTotal = breedingRecords.length;
    const confirmedPregnancies = breedingRecords.filter(r => r.pregnancyStatus === 'Pregnant').length;

    // Fetch health records
    const healthRecordsAll = await prisma.healthRecord.findMany({
      where: {
        animal: {
          teamId: team.id
        }
      },
      select: {
        id: true,
        type: true
      }
    });
    const healthTotal = healthRecordsAll.length;
    const vaccinations = healthRecordsAll.filter(r => r.type === 'Vaccination').length;
    const treatmentCount = healthRecordsAll.filter(h => h.type === 'Treatment').length;

    // Fetch weight records
    const weightRecordsAll = await prisma.weightRecord.findMany({
      where: {
        animal: {
          teamId: team.id
        }
      },
      select: {
        id: true,
        weightLbs: true
      }
    });

    // Categorize weights by ranges (same as dashboard-stats)
    const birthWeight = weightRecordsAll.filter(r => r.weightLbs < 100).length;
    const weaningWeight = weightRecordsAll.filter(r => r.weightLbs >= 100 && r.weightLbs < 500).length;
    const yearlingWeight = weightRecordsAll.filter(r => r.weightLbs >= 500 && r.weightLbs < 800).length;

    // Fetch animal events
    const animalEvents = await prisma.animalEvent.findMany({
      where: { teamId: team.id },
      select: {
        id: true,
        eventType: true,
        eventDate: true
      }
    });

    // Events breakdown using AnimalEventType enum values
    const healthEventTypes = [
      'VACCINATION', 'TREATMENT', 'ILLNESS', 'INJURY', 'PROCEDURE'
    ];
    const breedingEventTypes = [
      'BREEDING', 'CALVING', 'PREGNANCY_CHECK', 'BIRTH'
    ];
    const movementEventTypes = [
      'MOVEMENT', 'TRANSFER'
    ];

    let healthEvents = 0, breedingEvents = 0, movementEvents = 0, otherEvents = 0;
    animalEvents.forEach(ev => {
      if (healthEventTypes.includes(ev.eventType)) {
        healthEvents++;
      } else if (breedingEventTypes.includes(ev.eventType)) {
        breedingEvents++;
      } else if (movementEventTypes.includes(ev.eventType)) {
        movementEvents++;
      } else {
        otherEvents++;
      }
    });
    const totalEvents = animalEvents.length;

    // Fetch medications
    const medications = await prisma.medication.findMany({
      where: { teamId: team.id },
      select: {
        id: true,
        name: true,
        inventory: true,
        type: true,
        expirationDate: true
      }
    });
    // Medications breakdown
    let inStock = 0, lowStock = 0, outOfStock = 0, expired = 0;
    const now = new Date();
    medications.forEach(med => {
      if (med.inventory === 0) outOfStock++;
      else if (med.inventory !== null && med.inventory < 5) lowStock++;
      else if (med.inventory !== null) inStock++;
      if (med.expirationDate && new Date(med.expirationDate) < now) expired++;
    });
    const totalMedications = medications.length;

    // Fetch overview stats for right column and PastureAnalytics
    const [herds, animals, femaleAnimals, maleAnimals, activeAnimals, pastures] = await Promise.all([
      prisma.herd.count({ where: { teamId: team.id } }),
      prisma.animalHM.count({ where: { teamId: team.id } }),
      prisma.animalHM.count({ where: { teamId: team.id, sex: 'Female' } }),
      prisma.animalHM.count({ where: { teamId: team.id, sex: 'Male' } }),
      prisma.animalHM.count({ where: { teamId: team.id, status: 'Active' } }),
      prisma.pasture.findMany({
        where: { teamId: team.id },
        select: {
          id: true,
          name: true,
          latitude: true,
          longitude: true,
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

    // Process pastures for map view
    const pastureLocations = pastures
      .filter(p => p.latitude && p.longitude)
      .map(p => {
        const utilizationPercentage = p.maxCapacity && p.currentCapacity 
          ? (p.currentCapacity / p.maxCapacity) * 100 
          : 0;
        
        let status: 'optimal' | 'overgrazed' | 'underused' = 'optimal';
        if (utilizationPercentage > 80) status = 'overgrazed';
        else if (utilizationPercentage < 30) status = 'underused';
        
        return {
          id: p.id,
          name: p.name,
          latitude: p.latitude,
          longitude: p.longitude,
          currentCapacity: p.currentCapacity || 0,
          maxCapacity: p.maxCapacity || 0,
          animalCount: p._count.animals,
          utilizationPercentage,
          status
        };
      });

    // Build analytics response (dashboard-style)
    const analytics = {
      breeding: {
        total: breedingTotal,
        confirmedPregnancies
      },
      health: {
        total: healthTotal,
        vaccinations,
        treatmentCount,
        healthScore: healthTotal > 0 ? Math.max(0, 100 - (treatmentCount / healthTotal) * 10) : 100
      },
      weights: {
        birthWeight,
        weaningWeight,
        yearlingWeight
      },
      events: {
        total: totalEvents,
        health: healthEvents,
        breeding: breedingEvents,
        movement: movementEvents,
        other: otherEvents
      },
      medications: {
        total: totalMedications,
        inStock,
        lowStock,
        outOfStock,
        expired
      },
      overview: {
        totalHerds: herds,
        totalAnimals: animals,
        activeAnimals,
        femaleAnimals,
        maleAnimals,
        totalPastures,
      },
      pastures: {
        averageUtilization,
        totalCapacity,
        locations: pastureLocations,
      }
    };

    res.status(200).json({ data: { analytics } });
  } catch (error: any) {
    res.status(500).json({ error: { message: error.message || 'Internal server error' } });
  }
};