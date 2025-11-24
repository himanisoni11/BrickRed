import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient, HealthRecordType } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { throwIfNotAllowed } from '@/models/user';

const prisma = new PrismaClient();

// Add type definitions for raw query results
interface HerdAssignment {
  id: string;
  herdId: string | null;
  updatedAt: Date;
}

interface PastureChange {
  id: string;
  currentPastureId: string | null;
  updatedAt: Date;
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

// Get animal timeline events
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  const { animalId, limit = 50, offset = 0 } = req.query;

  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }

  if (!animalId || typeof animalId !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Animal ID is required.' } });
  }

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'read');

  try {
    // Get the team to verify it exists
    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!team) {
      return res.status(404).json({ error: { message: 'Team not found.' } });
    }

    // Get the animal with more complete details
    const animal = await prisma.animalHM.findFirst({
      where: {
        id: animalId,
        teamId: team.id,
      },
      select: {
        id: true,
        tagNumber: true,
        name: true,
        status: true,
        breedId: true,
        herdId: true,
        currentPastureId: true,
        damId: true,
        sireId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!animal) {
      return res.status(404).json({ error: { message: 'Animal not found.' } });
    }

    // Fetch health records with explicit type definition
    const healthRecords = await prisma.healthRecord.findMany({
      where: { animalId },
      select: {
        id: true,
        recordDate: true,
        type: true,
        diagnosis: true,
        notes: true,
        administeredBy: true,
        withdrawalDate: true, // Explicitly include withdrawalDate
        medication: {
          select: {
            name: true,
          },
        },
        createdAt: true,
      },
      orderBy: { recordDate: 'desc' },
    });

    // Fetch weight records
    const weightRecords = await prisma.weightRecord.findMany({
      where: { animalId },
      select: {
        id: true,
        recordDate: true,
        weightLbs: true,
        notes: true,
        createdAt: true,
      },
      orderBy: { recordDate: 'desc' },
    });

    // Fetch breeding records
    const breedingRecords = await prisma.breedingRecord.findMany({
      where: {
        OR: [
          { cowId: animalId },
          { sireId: animalId },
          { calfId: animalId },
        ],
      },
      select: {
        id: true,
        breedingDate: true,
        breedingType: true,
        calvingDate: true,
        calvingEase: true,
        calvingNotes: true,
        cow: {
          select: {
            id: true,
            tagNumber: true,
            name: true,
          },
        },
        sire: {
          select: {
            id: true,
            tagNumber: true,
            name: true,
          },
        },
        calf: {
          select: {
            id: true,
            tagNumber: true,
            name: true,
          },
        },
        createdAt: true,
      },
      orderBy: { breedingDate: 'desc' },
    });

    // Fetch herd assignment history
    // First, try to use history table if available
    let herdAssignments: HerdAssignment[] = [];
    try {
      herdAssignments = await prisma.$queryRaw<HerdAssignment[]>`
        SELECT a1.id, a1."herdId", a1."updatedAt"
        FROM "_AnimalHMHistory" a1
        JOIN (
          SELECT "id", "herdId", MAX("updatedAt") as max_updated
          FROM "_AnimalHMHistory"
          WHERE "id" = ${animalId} AND "herdId" IS NOT NULL
          GROUP BY "id", "herdId"
        ) a2 ON a1."id" = a2."id" AND a1."herdId" = a2."herdId" AND a1."updatedAt" = a2.max_updated
        ORDER BY a1."updatedAt" DESC
      `;
    } catch (error) {
      console.log("History table not available, using current herd assignment");
      // Initialize as empty array if query fails
      herdAssignments = [];
    }

    // Fetch pasture changes with proper typing
    let pastureChanges: PastureChange[] = [];
    try {
      pastureChanges = await prisma.$queryRaw<PastureChange[]>`
        SELECT a1.id, a1."currentPastureId", a1."updatedAt"
        FROM "_AnimalHMHistory" a1
        JOIN (
          SELECT "id", "currentPastureId", MAX("updatedAt") as max_updated
          FROM "_AnimalHMHistory"
          WHERE "id" = ${animalId}
          GROUP BY "id", "currentPastureId"
        ) a2 ON a1."id" = a2."id" AND a1."currentPastureId" = a2."currentPastureId" AND a1."updatedAt" = a2.max_updated
        ORDER BY a1."updatedAt" DESC
      `;
    } catch (error) {
      console.log("History table not available, using current pasture assignment");
      pastureChanges = [];
    }

    // Fetch offspring (animals where this animal is the dam or sire)
    const offspring = await prisma.animalHM.findMany({
      where: {
        OR: [
          { damId: animalId },
          { sireId: animalId },
        ],
      },
      select: {
        id: true,
        tagNumber: true,
        name: true,
        status: true,
        damId: true,
        sireId: true,
        dateOfBirth: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { dateOfBirth: 'desc' },
    });

    // Fetch herd details to get names for the events
    const herds = animal.herdId ? await prisma.herd.findMany({
      where: { 
        id: { 
          in: [animal.herdId, ...(Array.isArray(herdAssignments) 
            ? herdAssignments
              .filter(h => h.herdId !== null) // Explicitly filter out null herdIds
              .map(h => h.herdId as string) // Type assertion to ensure string type
            : [])]
        }
      },
      select: { id: true, name: true }
    }) : [];
    
    const herdMap = new Map(herds.map(h => [h.id, h.name]));

    // Combine all events into a timeline
    const events = [
      // Add creation event
      {
        id: `created-${animal.id}`,
        date: animal.createdAt.toISOString(),
        eventType: 'Created',
        title: 'Animal Created',
        description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was added to the system`,
        metadata: { animalId: animal.id },
      },
      
      // Add status change if updated different from created
      ...(animal.updatedAt.getTime() !== animal.createdAt.getTime() ? [{
        id: `updated-${animal.id}`,
        date: animal.updatedAt.toISOString(),
        eventType: 'Updated',
        title: 'Animal Updated',
        description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was updated`,
        metadata: { animalId: animal.id, status: animal.status },
      }] : []),
      
      // Convert health records to timeline events with enhanced medication details and safe access to withdrawalDate
      ...healthRecords.map(record => {
        const medicationInfo = record.medication?.name 
          ? `Medication: ${record.medication.name}` 
          : '';
          
        // Create description with safe access to all properties
        const description = [
          record.diagnosis,
          record.notes,
          medicationInfo,
          record.administeredBy ? `Administered by: ${record.administeredBy}` : '',
          // Safe access to withdrawalDate
          record.withdrawalDate ? `Withdrawal until: ${new Date(record.withdrawalDate).toLocaleDateString()}` : ''
        ].filter(Boolean).join(' - ');
        
        return {
          id: `health-${record.id}`,
          date: record.recordDate.toISOString(),
          eventType: 'HealthRecord',
          title: `Health: ${record.type}`,
          description,
          metadata: record,
        };
      }),
      
      // Add medication events as separate entries with safe access to properties
      ...healthRecords
        .filter(record => record.medication?.name)
        .map(record => ({
          id: `medication-${record.id}`,
          date: record.recordDate.toISOString(),
          eventType: 'MedicationAdministered',
          title: `Medication: ${record.medication?.name}`,
          description: `${record.medication?.name} administered${record.administeredBy ? ` by ${record.administeredBy}` : ''}`,
          metadata: {
            medication: record.medication,
            administeredBy: record.administeredBy,
            // Safe access to withdrawalDate
            withdrawalDate: record.withdrawalDate || null,
          },
        })),
      
      // Convert weight records to timeline events
      ...weightRecords.map(record => ({
        id: `weight-${record.id}`,
        date: record.recordDate.toISOString(),
        eventType: 'WeightRecord',
        title: 'Weight Recorded',
        description: `${record.weightLbs} lbs ${record.notes ? ` - ${record.notes}` : ''}`,
        metadata: record,
      })),
      
      // Convert breeding records to timeline events
      ...breedingRecords.map(record => {
        let title = '';
        let description = '';
        
        if (record.cow.id === animalId) {
          title = record.calvingDate ? 'Calving' : 'Breeding';
          description = record.calvingDate 
            ? `Calved${record.calf ? ` - Calf: ${record.calf.tagNumber}` : ''}`
            : `Bred with ${record.sire.tagNumber}${record.sire.name ? ` (${record.sire.name})` : ''}`;
            
          if (record.breedingType) {
            description += ` - Type: ${record.breedingType}`;
          }
          
          if (record.calvingEase) {
            description += ` - Calving ease: ${record.calvingEase}`;
          }
        } else if (record.sire.id === animalId) {
          title = 'Breeding (as Sire)';
          description = `Bred with ${record.cow.tagNumber}${record.cow.name ? ` (${record.cow.name})` : ''}`;
        } else if (record.calf?.id === animalId) {
          title = 'Birth';
          description = `Born to ${record.cow.tagNumber}${record.cow.name ? ` (${record.cow.name})` : ''}`;
        }
        
        return {
          id: `breeding-${record.id}`,
          date: (record.calvingDate || record.breedingDate).toISOString(),
          eventType: 'BreedingRecord',
          title,
          description,
          metadata: record,
        };
      }),
      
      // Add pasture change events
      ...(Array.isArray(pastureChanges) ? pastureChanges.map((change: any, index: number) => {
        // Skip the first entry if it's the initial assignment
        if (index === pastureChanges.length - 1 && change.updatedAt.getTime() === animal.createdAt.getTime()) {
          return null;
        }
        
        return {
          id: `pasture-${change.id}-${change.updatedAt.getTime()}`,
          date: change.updatedAt.toISOString(),
          eventType: 'PastureChange',
          title: 'Pasture Changed',
          description: `Animal moved to new pasture`,
          metadata: { pastureId: change.currentPastureId },
        };
      }).filter(Boolean) : []),
      
      // Add herd assignment events - either from history or initial assignment
      ...(herdAssignments.length > 0
        ? herdAssignments.map((change, index) => {
            // Skip the first entry if it's the initial assignment
            if (index === herdAssignments.length - 1 && change.updatedAt.getTime() === animal.createdAt.getTime()) {
              // For initial assignment, create a special "Initial Herd Assignment" event
              const herdName = change.herdId ? herdMap.get(change.herdId) || 'Unknown Herd' : 'No Herd';
              return {
                id: `herd-initial-${change.id}`,
                date: animal.createdAt.toISOString(),
                eventType: 'HerdAssignment',
                title: 'Initial Herd Assignment',
                description: `Animal was initially assigned to ${herdName}`,
                metadata: { 
                  herdId: change.herdId || null, // Handle null case explicitly
                  herdName
                },
              };
            }
            
            const herdName = change.herdId ? herdMap.get(change.herdId) || 'Unknown Herd' : 'No Herd';
            return {
              id: `herd-assignment-${change.id}-${change.updatedAt.getTime()}`,
              date: change.updatedAt.toISOString(),
              eventType: 'HerdAssignment',
              title: 'Herd Assignment Changed',
              description: `Animal was moved to ${herdName}`,
              metadata: { 
                herdId: change.herdId || null, // Handle null case explicitly
                herdName
              },
            };
          }).filter(Boolean)
        : (animal.herdId // If no history, add single event for current herd if exists
            ? [{
                id: `herd-current-${animal.id}`,
                date: animal.createdAt.toISOString(),
                eventType: 'HerdAssignment',
                title: 'Herd Assignment',
                description: `Animal was assigned to ${herdMap.get(animal.herdId) || 'Unknown Herd'}`,
                metadata: { 
                  herdId: animal.herdId,
                  herdName: herdMap.get(animal.herdId) || 'Unknown Herd'
                },
              }]
            : [])),
      
      // Add offspring events
      ...offspring.map(child => ({
        id: `offspring-${child.id}`,
        date: child.dateOfBirth.toISOString(),
        eventType: 'Offspring',
        title: child.damId === animalId ? 'Calf Born' : 'Sired Calf',
        description: `${child.damId === animalId ? 'Gave birth to' : 'Sired'} calf ${child.tagNumber}${child.name ? ` (${child.name})` : ''}`,
        metadata: child,
      })),
    ];

    // Sort all events by date (newest first) with null safety
    events.sort((a, b) => {
      if (!a || !b) return 0; // Handle potential null values
      return new Date(b.date).getTime() - new Date(a.date).getTime();
    });

    // Apply pagination
    const paginatedEvents = events.slice(Number(offset), Number(offset) + Number(limit));

    // Return data with proper structure like breed.ts
    return res.status(200).json({ 
      data: {
        events: paginatedEvents,
        meta: {
          total: events.length,
          limit: Number(limit),
          offset: Number(offset)
        }
      } 
    });
  } catch (error) {
    console.error('Error fetching animal timeline:', error);
    throw error;
  }
};
