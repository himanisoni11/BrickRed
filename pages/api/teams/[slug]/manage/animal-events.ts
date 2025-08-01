import type { NextApiRequest, NextApiResponse } from 'next';
import { AnimalEventType, PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';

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

// Create a proper UTC date from the input date string
const createUTCDate = (dateString: string) => {
  // Parse the date and ensure it's in UTC
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
};

// Get animal events with filtering options
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'read');

  // Extract filter parameters from query
  const { 
    animalId, 
    eventType, 
    startDate, 
    endDate, 
    pastureId,
    batchEventId,
    includeAnimal,
    includeBatchEvent,
    includePasture,
    limit,
    offset
  } = req.query;

  // Find the team ID from the slug
  const team = await prisma.team.findUnique({
    where: { slug: slug as string },
    select: { id: true }
  });
  
  if (!team) {
    return res.status(404).json({ error: { message: 'Team not found' } });
  }

  // Build filter conditions
  const where: any = {
    teamId: team.id
  };

  if (animalId) where.animalId = animalId as string;
  if (eventType) where.eventType = eventType as AnimalEventType;
  if (batchEventId) where.batchEventId = batchEventId as string;
  if (pastureId) where.pastureId = pastureId as string;
  
  if (startDate && endDate) {
    where.eventDate = {
      gte: new Date(startDate as string),
      lte: new Date(endDate as string)
    };
  } else if (startDate) {
    where.eventDate = { gte: new Date(startDate as string) };
  } else if (endDate) {
    where.eventDate = { lte: new Date(endDate as string) };
  }

  // Build include object for related data
  const include: any = {};
  if (includeAnimal === 'true') include.animal = true;
  if (includeBatchEvent === 'true') include.batchEvent = true;
  if (includePasture === 'true') include.pasture = true;

  // Parse pagination parameters
  const limitNum = limit ? parseInt(limit as string) : 100;
  const offsetNum = offset ? parseInt(offset as string) : 0;

  // Get total count for pagination
  const total = await prisma.animalEvent.count({ where });

  // Fetch events with filters and pagination
  const events = await prisma.animalEvent.findMany({
    where,
    include,
    orderBy: { eventDate: 'desc' },
    skip: offsetNum,
    take: limitNum
  });

  // Return data with pagination info
  res.status(200).json({ 
    data: events,
    pagination: {
      total,
      limit: limitNum,
      offset: offsetNum
    }
  });
};

// Create a new animal event or batch of events
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
<<<<<<< HEAD
    console.error('[animal-events] Missing team slug:', slug);
=======
>>>>>>> deployment-farm
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
<<<<<<< HEAD
  if (!teamMember) {
    console.error('[animal-events] No team member access for:', slug);
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  }
=======
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
>>>>>>> deployment-farm
  throwIfNotAllowed(teamMember, 'LOCATION', 'create');

  // Find the team ID from the slug
  const team = await prisma.team.findUnique({
    where: { slug: slug as string },
    select: { id: true }
  });
<<<<<<< HEAD

  if (!team) {
    console.error('[animal-events] Team not found for slug:', slug);
    return res.status(404).json({ error: { message: 'Team not found' } });
  }

  // Debug: Log incoming request body
  console.log('[animal-events] Incoming POST body:', req.body);

=======
  
  if (!team) {
    return res.status(404).json({ error: { message: 'Team not found' } });
  }

>>>>>>> deployment-farm
  // Check if this is a batch operation or single event
  const { isBatch, eventDate, eventType, animals, batchDetails } = req.body;

  // Validate common required fields
  if (!eventDate) {
<<<<<<< HEAD
    console.error('[animal-events] Missing eventDate:', req.body);
    return res.status(400).json({ error: { message: 'Event date is required' } });
  }

  if (!eventType || !Object.values(AnimalEventType).includes(eventType)) {
    console.error('[animal-events] Invalid eventType:', eventType, 'Allowed:', Object.values(AnimalEventType));
    return res.status(400).json({
      error: { message: 'Valid event type is required' }
=======
    return res.status(400).json({ error: { message: 'Event date is required' } });
  }
  
  if (!eventType || !Object.values(AnimalEventType).includes(eventType)) {
    return res.status(400).json({ 
      error: { message: 'Valid event type is required' } 
>>>>>>> deployment-farm
    });
  }

  try {
    // Handle batch event creation
    if (isBatch && Array.isArray(animals) && animals.length > 0) {
      const result = await prisma.$transaction(async (tx) => {
        // 1. Create the batch event
        const batchEvent = await tx.batchEvent.create({
          data: {
            eventDate: createUTCDate(eventDate), // Ensure UTC storage
            eventType,
            description: batchDetails?.description,
            notes: batchDetails?.notes,
            pastureId: batchDetails?.pastureId,
            recordedBy: teamMember.userId,
            metadata: batchDetails?.metadata,
            teamId: team.id
          }
        });
        
        // 2. Create individual animal events linked to the batch
        const animalEvents = await Promise.all(animals.map(async (animal: any) => {
          if (!animal.animalId) {
            throw new Error('Animal ID is required for each animal in batch');
          }
          
          return tx.animalEvent.create({
            data: {
              eventDate: createUTCDate(eventDate), // Ensure UTC storage
              eventType,
              animalId: animal.animalId,
              notes: animal.notes,
              cost: animal.cost,
              revenue: animal.revenue,
              pastureId: animal.pastureId || batchDetails?.pastureId,
              metadata: animal.metadata,
              recordedBy: teamMember.userId,
              teamId: team.id,
              batchEventId: batchEvent.id
            }
          });
        }));
        
        return {
          batchEvent,
          animalEvents
        };
      });
      
      res.status(201).json({ data: result });
    } 
    // Handle single event creation
    else {
      const { animalId, notes, cost, revenue, pastureId, metadata } = req.body;
      
      if (!animalId) {
<<<<<<< HEAD
        console.error('[animal-events] Missing animalId:', req.body);
        return res.status(400).json({ error: { message: 'Animal ID is required' } });
      }

      // Debug: Log resolved team and event data
      console.log('[animal-events] Creating event for team:', team.id, 'animalId:', animalId, 'eventType:', eventType, 'eventDate:', eventDate);

=======
        return res.status(400).json({ error: { message: 'Animal ID is required' } });
      }
      
>>>>>>> deployment-farm
      const animalEvent = await prisma.animalEvent.create({
        data: {
          eventDate: createUTCDate(eventDate), // Ensure UTC storage
          eventType,
          animalId,
          notes,
          cost,
          revenue,
          pastureId,
          metadata,
          recordedBy: teamMember.userId,
          teamId: team.id
        }
      });
<<<<<<< HEAD

      // Debug: Log created event
      console.log('[animal-events] Created animalEvent:', animalEvent);

      res.status(201).json({ data: animalEvent });
    }
  } catch (error: any) {
    // Debug: Log error details
    console.error('[animal-events] Error during creation:', error);

=======
      
      res.status(201).json({ data: animalEvent });
    }
  } catch (error: any) {
>>>>>>> deployment-farm
    // Handle Prisma errors
    if (error.code === 'P2003') {
      return res.status(400).json({
        error: { message: 'Invalid reference: One or more IDs provided do not exist' }
      });
    }
<<<<<<< HEAD

=======
    
>>>>>>> deployment-farm
    throw error;
  }
};

// Update an animal event
const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'update');
  
  // Extract the event ID and other data from the request body
  const { id, eventDate, eventType, animalId, notes, cost, revenue, pastureId, metadata } = req.body;
  
  if (!id) {
    return res.status(400).json({ error: { message: 'Event ID is required' } });
  }
  
  // Find the team ID from the slug to ensure ownership
  const team = await prisma.team.findUnique({
    where: { slug: slug as string },
    select: { id: true }
  });
  
  if (!team) {
    return res.status(404).json({ error: { message: 'Team not found' } });
  }

  try {
    // Verify the event belongs to this team
    const existingEvent = await prisma.animalEvent.findFirst({
      where: {
        id,
        teamId: team.id
      }
    });
    
    if (!existingEvent) {
      return res.status(404).json({ error: { message: 'Event not found or does not belong to this team' } });
    }
    
    // Update the event
    const updatedEvent = await prisma.animalEvent.update({
      where: { id },
      data: {
        eventDate: eventDate ? createUTCDate(eventDate) : undefined, // Ensure UTC storage
        eventType,
        animalId,
        notes,
        cost,
        revenue,
        pastureId,
        metadata,
        updatedAt: new Date()
      }
    });
    
    res.status(200).json({ data: updatedEvent });
  } catch (error: any) {
    // Handle not found errors
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: { message: 'Event not found.' }
      });
    }
    
    // Handle reference errors
    if (error.code === 'P2003') {
      return res.status(400).json({
        error: { message: 'Invalid reference: One or more IDs provided do not exist' }
      });
    }
    
    throw error;
  }
};

// Delete an animal event
const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'delete');
  
<<<<<<< HEAD
  const { id, deleteBatch, healthRecordId } = req.body;

  // Support deleting by healthRecordId in metadata
  if (healthRecordId) {
    const team = await prisma.team.findUnique({
      where: { slug: slug as string },
      select: { id: true }
    });
    if (!team) {
      return res.status(404).json({ error: { message: 'Team not found' } });
    }
    const events = await prisma.animalEvent.findMany({
      where: {
        teamId: team.id,
        metadata: {
          path: ['healthRecordId'],
          equals: healthRecordId
        }
      }
    });
    if (events.length === 0) {
      return res.status(404).json({ error: { message: 'Animal event for health record not found.' } });
    }
    await prisma.animalEvent.deleteMany({
      where: {
        teamId: team.id,
        metadata: {
          path: ['healthRecordId'],
          equals: healthRecordId
        }
      }
    });
    return res.status(204).end();
  }

=======
  const { id, deleteBatch } = req.body;
  
>>>>>>> deployment-farm
  if (!id) {
    return res.status(400).json({ error: { message: 'Event ID is required' } });
  }
  
  // Find the team ID from the slug to ensure ownership
  const team = await prisma.team.findUnique({
    where: { slug: slug as string },
    select: { id: true }
  });
  
  if (!team) {
    return res.status(404).json({ error: { message: 'Team not found' } });
  }

  try {
    // Check if the event exists and belongs to this team
    const existingEvent = await prisma.animalEvent.findFirst({
      where: {
        id,
        teamId: team.id
      },
      include: {
        batchEvent: true
      }
    });
    
    if (!existingEvent) {
      return res.status(404).json({ error: { message: 'Event not found or does not belong to this team' } });
    }
    
    // Special handling for batch events
    if (existingEvent.batchEventId && deleteBatch === true) {
      // Delete the entire batch including all related events
      await prisma.$transaction([
        // First delete all events in this batch
        prisma.animalEvent.deleteMany({
          where: {
            batchEventId: existingEvent.batchEventId,
            teamId: team.id
          }
        }),
        // Then delete the batch event itself
        prisma.batchEvent.delete({
          where: {
            id: existingEvent.batchEventId
          }
        })
      ]);
      
      return res.status(204).end();
    }
    
    // Delete just the single event
    await prisma.animalEvent.delete({
      where: { id }
    });
    
    // If this was the last event in a batch, consider deleting the batch too
    if (existingEvent.batchEventId) {
      const remainingEventsInBatch = await prisma.animalEvent.count({
        where: {
          batchEventId: existingEvent.batchEventId
        }
      });
      
      if (remainingEventsInBatch === 0) {
        await prisma.batchEvent.delete({
          where: {
            id: existingEvent.batchEventId
          }
        });
      }
    }
    
    res.status(204).end();
  } catch (error: any) {
    // Handle not found errors
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: { message: 'Event not found.' }
      });
    }
    throw error;
  }
};
