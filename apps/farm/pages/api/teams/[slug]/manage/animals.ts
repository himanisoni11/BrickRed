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
  const { method } = req;
  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      case 'POST':
        await handlePOST(req, res);
        break;
      case 'PUT':
        await handlePUT(req, res);
        break;
      case 'DELETE':
        await handleDELETE(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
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

// List all AnimalHM for the team
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
    // --- PDF download support ---
    if (req.query.downloadPdf) {
      const animalId = req.query.downloadPdf as string;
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

      // --- Fetch all timeline events ---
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

      // Get animal events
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

      // IMPROVED DEDUPLICATION: Use a Map with fully qualified unique keys
      const eventsMap = new Map();
      
      // Helper to add an event to the map with a consistent unique key
      const addEvent = (eventType: string, sourceId: string, date: string, event: any) => {
        // Create a truly unique key that includes both type and source ID
        const uniqueKey = `${eventType}-${sourceId}`;
        // Only add if not already in the map
        if (!eventsMap.has(uniqueKey)) {
          eventsMap.set(uniqueKey, {
            id: uniqueKey,
            ...event
          });
        }
      };

      // Add creation event
      addEvent('Created', animal.id, animal.createdAt.toISOString(), {
        date: animal.createdAt.toISOString(),
        eventType: 'Created',
        title: 'Animal Created',
        description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was added to the system`,
      });
      
      // Add updated event if different from created
      if (animal.updatedAt.getTime() !== animal.createdAt.getTime()) {
        addEvent('Updated', animal.id, animal.updatedAt.toISOString(), {
          date: animal.updatedAt.toISOString(),
          eventType: 'Updated',
          title: 'Animal Updated',
          description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was updated`,
        });
      }

      // Health records
      healthRecords.forEach(record => {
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
        
        addEvent('HealthRecord', record.id, record.recordDate.toISOString(), {
          date: record.recordDate.toISOString(),
          eventType: 'HealthRecord',
          title: record.medication?.name ? `Health: ${record.type} (${record.medication.name})` : `Health: ${record.type}`,
          description,
          metadata: record,
        });
        
        // Only add medication event if it has a medication name and is not already added
        if (record.medication?.name) {
          addEvent('MedicationAdministered', record.id, record.recordDate.toISOString(), {
            date: record.recordDate.toISOString(),
            eventType: 'MedicationAdministered',
            title: `Medication: ${record.medication.name}`,
            description: `${record.medication.name} administered${record.administeredBy ? ` by ${record.administeredBy}` : ''}`,
            metadata: {
              medication: record.medication,
              administeredBy: record.administeredBy,
              withdrawalDate: record.withdrawalDate || null,
            },
          });
        }
      });
      
      // Weight records
      weightRecords.forEach(record => {
        addEvent('WeightRecord', record.id, record.recordDate.toISOString(), {
          date: record.recordDate.toISOString(),
          eventType: 'WeightRecord',
          title: 'Weight Recorded',
          description: `${record.weightLbs} lbs${record.notes ? ` - ${record.notes}` : ''}`,
          metadata: record,
        });
      });
      
      // Breeding records
      breedingRecords.forEach(record => {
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
        
        const eventDate = (record.calvingDate || record.breedingDate).toISOString();
        
        addEvent('BreedingRecord', record.id, eventDate, {
          date: eventDate,
          eventType: 'BreedingRecord',
          title,
          description,
          metadata: record,
        });
      });
      
      // Offspring events
      offspring.forEach(child => {
        addEvent('Offspring', child.id, child.dateOfBirth.toISOString(), {
          date: child.dateOfBirth.toISOString(),
          eventType: 'Offspring',
          title: child.damId === animalId ? 'Calf Born' : 'Sired Calf',
          description: `${child.damId === animalId ? 'Gave birth to' : 'Sired'} calf ${child.tagNumber}${child.name ? ` (${child.name})` : ''}`,
          metadata: child,
        });
      });
      
      // Animal events from AnimalEvent table - with improved duplicate detection
      animalEvents.forEach(ev => {
        // Skip events that are already captured by more specific event types
        const eventDate = ev.eventDate.toISOString();
        const dateStr = eventDate.substring(0, 10); // Date part only for comparison
        
        // Check if this event is already covered by a more specific event
        const isDuplicate = 
          // Health/Vaccination/Treatment records on the same day
          ((ev.eventType === 'VACCINATION' || ev.eventType === 'TREATMENT') && 
            healthRecords.some(hr => hr.recordDate.toISOString().substring(0, 10) === dateStr)) ||
          // Weight records on the same day
          (ev.eventType === 'WEIGHT' && 
            weightRecords.some(wr => wr.recordDate.toISOString().substring(0, 10) === dateStr)) ||
          // Breeding or calving records on the same day
          ((ev.eventType === 'BREEDING' || ev.eventType === 'CALVING') && 
            breedingRecords.some(br => 
              (br.breedingDate.toISOString().substring(0, 10) === dateStr ||
              (br.calvingDate && br.calvingDate.toISOString().substring(0, 10) === dateStr))));

        if (!isDuplicate) {
          addEvent(String(ev.eventType), ev.id, eventDate, {
            date: eventDate,
            eventType: String(ev.eventType),
            title: String(ev.eventType),
            description: ev.notes || '',
            metadata: ev.metadata,
          });
        }
      });

      // Convert Map to array and sort by date
      const timeline = Array.from(eventsMap.values()).sort((a, b) => 
        new Date(a.date).getTime() - new Date(b.date).getTime()
      );

      // Sort all events by date (newest first instead of oldest first)
      timeline.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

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

      const pdfBuffer = await generateAnimalTimelinePDF(pdfData);
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="Animal_${animal.tagNumber}_Timeline.pdf"`);
      res.send(pdfBuffer);
      return;
    }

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

    // Parse query parameters
    const {
      status,
      sex,
      breedId,
      currentPastureId,
      herdId,
      classification,
      tagNumber,
      name,
      search,
      limit = '20',
      offset = '0',
      sort = 'tagNumber',
      order = 'asc',
      includeBreed = 'false',
      includeHerd = 'false',
      includePasture = 'false',
    } = req.query;

    // Build where conditions
    const where: any = { teamId: team.id };
    
    // Add filters if they exist
    if (status) where.status = Array.isArray(status) ? { in: status } : status;
    if (sex) where.sex = Array.isArray(sex) ? { in: sex } : sex;
    if (breedId) where.breedId = Array.isArray(breedId) ? { in: breedId } : breedId;
    if (currentPastureId) where.currentPastureId = Array.isArray(currentPastureId) ? { in: currentPastureId } : currentPastureId;
    if (herdId) where.herdId = Array.isArray(herdId) ? { in: herdId } : herdId;
    if (classification) where.classification = Array.isArray(classification) ? { in: classification } : classification;
    
    // Search filters - support both individual and combined search
    if (search) {
      // General search across both tagNumber and name
      const searchTerm = Array.isArray(search) ? search[0] : search;
      where.OR = [
        { tagNumber: { contains: searchTerm, mode: 'insensitive' } },
        { name: { contains: searchTerm, mode: 'insensitive' } }
      ];
    } else {
      // Individual field searches (for backward compatibility)
      if (tagNumber) where.tagNumber = { contains: Array.isArray(tagNumber) ? tagNumber[0] : tagNumber, mode: 'insensitive' };
      if (name) where.name = { contains: Array.isArray(name) ? name[0] : name, mode: 'insensitive' };
    }

    // Build include options for related data
    const include: any = {};
    if (includeBreed === 'true') include.breed = true;
    if (includeHerd === 'true') include.herd = true;
    if (includePasture === 'true') include.currentPasture = true;
    
    // Parse pagination parameters
    const limitNum = parseInt(Array.isArray(limit) ? limit[0] : limit, 10);
    const offsetNum = parseInt(Array.isArray(offset) ? offset[0] : offset, 10);
    
    // Parse sort parameters
    const sortField = Array.isArray(sort) ? sort[0] : sort;
    const sortOrder = Array.isArray(order) ? order[0] : order;
    
    // Validate sort field is valid
    const validSortFields = ['id', 'tagNumber', 'name', 'sex', 'dateOfBirth', 'status', 'createdAt', 'updatedAt'];
    if (!validSortFields.includes(sortField)) {
      return res.status(400).json({ 
        error: { message: `Invalid sort field. Valid options are: ${validSortFields.join(', ')}` }
      });
    }

    // Execute query with all parameters
    const [animals, total] = await Promise.all([
      prisma.animalHM.findMany({
        where,
        include: Object.keys(include).length > 0 ? include : undefined,
        orderBy: { [sortField]: sortOrder.toLowerCase() === 'desc' ? 'desc' : 'asc' },
        skip: offsetNum,
        take: limitNum,
      }),
      prisma.animalHM.count({ where })
    ]);

    // Return data with pagination metadata
    res.status(200).json({
      data: animals,
      meta: {
        total,
        limit: limitNum,
        offset: offsetNum,
        sort: sortField,
        order: sortOrder.toLowerCase(),
      }
    });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: { message: error.message || 'Internal server error' } });
  }
};

// Create a new AnimalHM
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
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
    throwIfNotAllowed(teamMember, 'LOCATION', 'create');
    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!team)
      return res.status(404).json({ error: { message: 'Team not found.' } });

    // Validate required fields - breedId removed from required list
    const { tagNumber, sex, dateOfBirth } = req.body;
    if (!tagNumber || !sex || !dateOfBirth) {
      return res.status(400).json({
        error: {
          message:
            'Missing required fields: tagNumber, sex, dateOfBirth are required.',
        },
      });
    }

    const data = { ...req.body, teamId: team.id };

    // If herdId is provided, validate that herd belongs to this team
    if (data.herdId) {
      const herd = await prisma.herd.findFirst({
        where: { id: data.herdId, teamId: team.id },
      });
      if (!herd)
        return res
          .status(400)
          .json({ error: { message: 'Invalid herdId for this team' } });
    }

    const animal = await prisma.animalHM.create({ data });
    res.status(201).json({ data: animal });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: { message: error.message || 'Internal server error' } });
  }
};

// Update an AnimalHM by id
const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id, ...data } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Animal id is required' } });

  // Auth check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'update');

  // Find team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the animal belongs to this team
  const animal = await prisma.animalHM.findUnique({ where: { id } });
  if (!animal || animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Resource does not belong to your team.' } });
  }

  // If herdId is provided, optionally validate that herd belongs to this team
  if (data.herdId) {
    const herd = await prisma.herd.findUnique({
      where: { id: data.herdId, teamId: team.id },
    });
    if (!herd)
      return res
        .status(400)
        .json({ error: { message: 'Invalid herdId for this team' } });
  }

  const updated = await prisma.animalHM.update({ where: { id }, data });
  res.status(200).json({ data: updated });
};

// Delete an AnimalHM by id
const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Animal id is required' } });

  // Auth check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'delete');

  // Find team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the animal belongs to this team
  const animal = await prisma.animalHM.findUnique({ where: { id } });
  if (!animal || animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Resource does not belong to your team.' } });
  }

  await prisma.animalHM.delete({ where: { id } });
  res.status(204).end();
};
