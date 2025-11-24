import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { throwIfNotAllowed } from '@/models/user';
import { generateAnimalTimelinePDF } from '@/utils/reportGenerators';

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: { message: `Method ${req.method} Not Allowed` } });
  }

  try {
    let { slug } = req.query;
    const { animalId } = req.query;

    if (Array.isArray(slug)) slug = slug[0];
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required.' } });
    }
    if (!animalId || typeof animalId !== 'string') {
      return res.status(400).json({ error: { message: 'Animal ID is required.' } });
    }

    // Auth
    const teamMember = await throwIfNoTeamAccess(req, res);
    if (!teamMember)
      return res.status(401).json({ error: { message: 'Authentication failed.' } });
    throwIfNotAllowed(teamMember, 'LOCATION', 'read');

    // Find the animal and its timeline data
    const animal = await prisma.animalHM.findUnique({
      where: { id: animalId },
      include: {
        breed: true,
        herd: true,
      },
    });
    if (!animal) {
      return res.status(404).json({ error: { message: 'Animal not found.' } });
    }

    // --- Fetch all timeline events using the same logic as useAnimalTimeline ---
    // Get health records
    const healthRecords = await prisma.healthRecord.findMany({
      where: { animalId },
      select: {
        id: true,
        recordDate: true,
        type: true,
        diagnosis: true,
        notes: true,
        administeredBy: true,
        withdrawalDate: true,
        medication: { select: { name: true } },
        createdAt: true,
      },
      orderBy: { recordDate: 'desc' },
    });

    // Get weight records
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

    // Get breeding records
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
        cow: { select: { id: true, tagNumber: true, name: true } },
        sire: { select: { id: true, tagNumber: true, name: true } },
        calf: { select: { id: true, tagNumber: true, name: true } },
        createdAt: true,
      },
      orderBy: { breedingDate: 'desc' },
    });

    // Get offspring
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

    // Get animal events (AnimalEvent table)
    const animalEvents = await prisma.animalEvent.findMany({
      where: { animalId },
      orderBy: { eventDate: 'asc' },
      select: {
        id: true,
        eventDate: true,
        eventType: true,
        notes: true,
        metadata: true,
      },
    });

    // Create a Set to track unique events by ID to avoid duplicates
    const eventMap = new Map();
    const uniqueIds = new Set();
    
    // Helper to add events only if they don't exist yet
    const addUniqueEvent = (event: any, id: string) => {
      const uniqueId = `${event.eventType}-${id}`;
      if (!uniqueIds.has(uniqueId)) {
        uniqueIds.add(uniqueId);
        return true;
      }
      return false;
    };

    // Compose timeline events (merge all sources)
    const timeline: any[] = [];
    
    // Basic animal events (created/updated)
    timeline.push({
      id: `created-${animal.id}`,
      date: animal.createdAt.toISOString(),
      eventType: 'Created',
      title: 'Animal Created',
      description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was added to the system`,
    });
    
    if (animal.updatedAt.getTime() !== animal.createdAt.getTime()) {
      timeline.push({
        id: `updated-${animal.id}`,
        date: animal.updatedAt.toISOString(),
        eventType: 'Updated',
        title: 'Animal Updated',
        description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was updated`,
      });
    }

    // Health records (including medication information in one event)
    healthRecords.forEach(record => {
      if (addUniqueEvent({eventType: 'HealthRecord'}, record.id)) {
        const medicationInfo = record.medication?.name 
          ? `Medication: ${record.medication.name}` 
          : '';
          
        const description = [
          record.diagnosis,
          record.notes,
          medicationInfo,
          record.administeredBy ? `Administered by: ${record.administeredBy}` : '',
          record.withdrawalDate ? `Withdrawal until: ${new Date(record.withdrawalDate).toLocaleDateString()}` : ''
        ].filter(Boolean).join(' - ');
        
        timeline.push({
          id: `health-${record.id}`,
          date: record.recordDate.toISOString(),
          eventType: 'HealthRecord',
          title: record.medication?.name ? `Health: ${record.type} (${record.medication.name})` : `Health: ${record.type}`,
          description,
          metadata: record,
        });
      }
    });
    
    // Weight records
    weightRecords.forEach(record => {
      if (addUniqueEvent({eventType: 'WeightRecord'}, record.id)) {
        timeline.push({
          id: `weight-${record.id}`,
          date: record.recordDate.toISOString(),
          eventType: 'WeightRecord',
          title: 'Weight Recorded',
          description: `${record.weightLbs} lbs${record.notes ? ` - ${record.notes}` : ''}`,
          metadata: record,
        });
      }
    });
    
    // Breeding records
    breedingRecords.forEach(record => {
      if (addUniqueEvent({eventType: 'BreedingRecord'}, record.id)) {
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
        
        timeline.push({
          id: `breeding-${record.id}`,
          date: (record.calvingDate || record.breedingDate).toISOString(),
          eventType: 'BreedingRecord',
          title,
          description,
          metadata: record,
        });
      }
    });
    
    // Offspring events
    offspring.forEach(child => {
      if (addUniqueEvent({eventType: 'Offspring'}, child.id)) {
        timeline.push({
          id: `offspring-${child.id}`,
          date: child.dateOfBirth.toISOString(),
          eventType: 'Offspring',
          title: child.damId === animalId ? 'Calf Born' : 'Sired Calf',
          description: `${child.damId === animalId ? 'Gave birth to' : 'Sired'} calf ${child.tagNumber}${child.name ? ` (${child.name})` : ''}`,
          metadata: child,
        });
      }
    });
    
    // AnimalEvent table events - check if these are already covered by other events
    animalEvents.forEach(ev => {
      // Skip events that might be duplicates of more specific events
      const isDuplicate = 
        (ev.eventType === 'VACCINATION' || ev.eventType === 'TREATMENT') && healthRecords.some(hr => 
          hr.recordDate.toISOString().substring(0, 10) === ev.eventDate.toISOString().substring(0, 10)) ||
        (ev.eventType === 'WEIGHT') && weightRecords.some(wr => 
          wr.recordDate.toISOString().substring(0, 10) === ev.eventDate.toISOString().substring(0, 10)) ||
        (ev.eventType === 'BREEDING' || ev.eventType === 'CALVING') && breedingRecords.some(br => 
          (br.breedingDate.toISOString().substring(0, 10) === ev.eventDate.toISOString().substring(0, 10) ||
           (br.calvingDate && br.calvingDate.toISOString().substring(0, 10) === ev.eventDate.toISOString().substring(0, 10))));

      if (!isDuplicate && addUniqueEvent(ev, ev.id)) {
        timeline.push({
          id: `event-${ev.id}`,
          date: ev.eventDate.toISOString(),
          eventType: String(ev.eventType),
          title: String(ev.eventType),
          description: ev.notes || '',
          metadata: ev.metadata,
        });
      }
    });

    // Sort all events by date (oldest first)
    timeline.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Create PDF data using the animal details and timeline
    const pdfData = {
      tagNumber: animal.tagNumber,
      name: animal.name ?? undefined,
      sex: animal.sex ? String(animal.sex) : undefined,
      dateOfBirth: animal.dateOfBirth ? animal.dateOfBirth.toISOString().slice(0, 10) : undefined,
      status: animal.status ? String(animal.status) : undefined,
      breed: animal.breed?.name ?? undefined,
      herd: animal.herd?.name ?? undefined,
      classification: animal.classification ? String(animal.classification) : undefined,
      notes: animal.notes ?? undefined,
      timeline,
    };

    // Generate PDF and return it
    const pdfBuffer = await generateAnimalTimelinePDF(pdfData);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Animal_${animal.tagNumber}_Timeline.pdf"`);
    res.send(pdfBuffer);
  } catch (error: any) {
    console.error('Error generating animal timeline PDF:', error);
    res.status(500).json({ error: { message: error.message || 'Internal server error' } });
  }
}
