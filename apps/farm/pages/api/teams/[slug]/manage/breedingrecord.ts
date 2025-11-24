import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient, BreedingType, PregnancyStatus, CalvingEase } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { throwIfNotAllowed } from '@/models/user';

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

// Get all breeding records for a team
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

  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Handle query parameters for filtering
  const { cowId, sireId, status } = req.query;

  const where: any = {
    cow: { teamId: team.id },
  };

  if (cowId) where.cowId = Array.isArray(cowId) ? cowId[0] : cowId;
  if (sireId) where.sireId = Array.isArray(sireId) ? sireId[0] : sireId;
  if (status) where.pregnancyStatus = Array.isArray(status) ? status[0] : status;

  // Get breeding records with related data
  const records = await prisma.breedingRecord.findMany({
    where,
    include: {
      cow: { select: { tagNumber: true, name: true } },
      sire: { select: { tagNumber: true, name: true } },
      calf: { select: { tagNumber: true, name: true, sex: true } },
    },
    orderBy: { breedingDate: 'desc' },
  });

  res.status(200).json({ data: records });
};

// Create a new breeding record
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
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
  throwIfNotAllowed(teamMember, 'LOCATION', 'create');

  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  const { cowId, sireId, breedingDate, breedingType, ...data } = req.body;

  // Validate required fields
  if (!cowId || !sireId || !breedingDate || !breedingType) {
    return res.status(400).json({
      error: {
        message: 'Missing required fields: cowId, sireId, breedingDate, and breedingType are required.',
      },
    });
  }

  // Verify the cow and sire belong to the team
  const cow = await prisma.animalHM.findUnique({ where: { id: cowId } });
  const sire = await prisma.animalHM.findUnique({ where: { id: sireId } });

  if (!cow || cow.teamId !== team.id) {
    return res.status(403).json({
      error: { message: 'Forbidden: Cow does not belong to your team.' },
    });
  }

  if (!sire || sire.teamId !== team.id) {
    return res.status(403).json({
      error: { message: 'Forbidden: Sire does not belong to your team.' },
    });
  }

  // Verify the cow is female and sire is male
  if (cow.sex !== 'Female') {
    return res.status(400).json({
      error: { message: 'The cow must be female.' },
    });
  }

  if (sire.sex !== 'Male') {
    return res.status(400).json({
      error: { message: 'The sire must be male.' },
    });
  }

  try {
    // Create the breeding record
    const record = await prisma.breedingRecord.create({
      data: {
        cowId,
        sireId,
        breedingDate: new Date(breedingDate),
        breedingType: breedingType as BreedingType,
        pregnancyStatus: data.pregnancyStatus as PregnancyStatus | undefined,
        expectedCalvingDate: data.expectedCalvingDate ? new Date(data.expectedCalvingDate) : undefined,
        pregnancyCheckDate: data.pregnancyCheckDate ? new Date(data.pregnancyCheckDate) : undefined,
        calvingDate: data.calvingDate ? new Date(data.calvingDate) : undefined,
        calvingEase: data.calvingEase as CalvingEase | undefined,
        calvingNotes: data.calvingNotes || undefined,
        notes: data.notes || undefined,
        calfId: data.calfId || undefined,
      },
      include: {
        cow: { select: { tagNumber: true, name: true } },
        sire: { select: { tagNumber: true, name: true } },
        calf: { select: { tagNumber: true, name: true, sex: true } },
      },
    });

    // Create animal events for both cow and sire
    await Promise.all([
      // Create event for cow
      prisma.animalEvent.create({
        data: {
          eventDate: new Date(breedingDate),
          eventType: 'BREEDING',
          animalId: cowId,
          notes: data.notes || null,
          teamId: team.id,
          recordType: 'BREEDING',
          recordId: record.id,
          metadata: { breedingRecordId: record.id, role: 'cow' }
        }
      }),
      // Create event for sire
      prisma.animalEvent.create({
        data: {
          eventDate: new Date(breedingDate),
          eventType: 'BREEDING',
          animalId: sireId,
          notes: data.notes || null,
          teamId: team.id,
          recordType: 'BREEDING',
          recordId: record.id,
          metadata: { breedingRecordId: record.id, role: 'sire' }
        }
      })
    ]);

    res.status(201).json({ data: record });
  } catch (error: any) {
    console.error('Error creating breeding record:', error);
    return res.status(500).json({ 
      error: { 
        message: error.message || 'Error creating breeding record',
        details: error
      } 
    });
  }
};

// Update a breeding record
const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];

  const { id, cowId, sireId, ...data } = req.body;

  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'BreedingRecord id is required' } });

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'update');

  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Format dates properly if provided
  const updateData: any = {};
  
  if (data.breedingDate) {
    updateData.breedingDate = new Date(data.breedingDate);
  }
  
  if (data.expectedCalvingDate) {
    updateData.expectedCalvingDate = new Date(data.expectedCalvingDate);
  } else if (data.expectedCalvingDate === null) {
    updateData.expectedCalvingDate = null;
  }
  
  if (data.pregnancyCheckDate) {
    updateData.pregnancyCheckDate = new Date(data.pregnancyCheckDate);
  } else if (data.pregnancyCheckDate === null) {
    updateData.pregnancyCheckDate = null;
  }
  
  if (data.calvingDate) {
    updateData.calvingDate = new Date(data.calvingDate);
  } else if (data.calvingDate === null) {
    updateData.calvingDate = null;
  }

  // Add all other data fields
  if (data.breedingType !== undefined) updateData.breedingType = data.breedingType;
  if (data.pregnancyStatus !== undefined) updateData.pregnancyStatus = data.pregnancyStatus;
  if (data.calvingEase !== undefined) updateData.calvingEase = data.calvingEase;
  if (data.calvingNotes !== undefined) updateData.calvingNotes = data.calvingNotes;
  if (data.notes !== undefined) updateData.notes = data.notes;
  if (data.calfId !== undefined) updateData.calfId = data.calfId;

  // Ensure the record belongs to the team
  const record = await prisma.breedingRecord.findUnique({
    where: { id },
    include: { cow: true, sire: true },
  });

  if (!record || record.cow.teamId !== team.id) {
    return res.status(403).json({
      error: {
        message: 'Forbidden: Resource does not belong to your team.',
      },
    });
  }

  try {
    // Update the record
    const updated = await prisma.breedingRecord.update({
      where: { id },
      data: updateData,
      include: {
        cow: { select: { tagNumber: true, name: true } },
        sire: { select: { tagNumber: true, name: true } },
        calf: { select: { tagNumber: true, name: true, sex: true } },
      }
    });

    // Update existing animal events or create new ones if they don't exist
    if (data.breedingDate) {
      // Find existing events
      const events = await prisma.animalEvent.findMany({
        where: {
          recordId: id,
          recordType: 'BREEDING',
          teamId: team.id
        }
      });

      // Group events by animal ID
      const cowEvents = events.filter(e => e.animalId === record.cowId);
      const sireEvents = events.filter(e => e.animalId === record.sireId);

      // Update or create events for cow
      if (cowEvents.length > 0) {
        await Promise.all(cowEvents.map(event => 
          prisma.animalEvent.update({
            where: { id: event.id },
            data: {
              eventDate: updateData.breedingDate,
              notes: data.notes !== undefined ? data.notes : event.notes,
            }
          })
        ));
      } else {
        await prisma.animalEvent.create({
          data: {
            eventDate: updateData.breedingDate,
            eventType: 'BREEDING',
            animalId: record.cowId,
            notes: data.notes || record.notes,
            teamId: team.id,
            recordType: 'BREEDING',
            recordId: record.id,
            metadata: { breedingRecordId: record.id, role: 'cow' }
          }
        });
      }

      // Update or create events for sire
      if (sireEvents.length > 0) {
        await Promise.all(sireEvents.map(event => 
          prisma.animalEvent.update({
            where: { id: event.id },
            data: {
              eventDate: updateData.breedingDate,
              notes: data.notes !== undefined ? data.notes : event.notes,
            }
          })
        ));
      } else {
        await prisma.animalEvent.create({
          data: {
            eventDate: updateData.breedingDate,
            eventType: 'BREEDING',
            animalId: record.sireId,
            notes: data.notes || record.notes,
            teamId: team.id,
            recordType: 'BREEDING',
            recordId: record.id,
            metadata: { breedingRecordId: record.id, role: 'sire' }
          }
        });
      }
    }

    res.status(200).json({ data: updated });
  } catch (error: any) {
    console.error('Error updating breeding record:', error);
    return res.status(500).json({ 
      error: { 
        message: error.message || 'Error updating breeding record',
        details: error
      } 
    });
  }
};

// Delete a breeding record
const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];

  const { id } = req.body;

  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'BreedingRecord id is required' } });

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'delete');

  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });

  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the record belongs to the team before deletion
  const record = await prisma.breedingRecord.findUnique({
    where: { id },
    include: { cow: true },
  });

  if (!record || record.cow.teamId !== team.id) {
    return res.status(403).json({
      error: {
        message: 'Forbidden: Resource does not belong to your team.',
      },
    });
  }

  try {
    // Delete associated animal events first
    await prisma.animalEvent.deleteMany({
      where: {
        recordId: id,
        recordType: 'BREEDING',
        teamId: team.id
      }
    });
    
    // Check if this record has a linked calf
    if (record.calfId) {
      // Unlink the calf rather than preventing deletion
      await prisma.breedingRecord.update({
        where: { id },
        data: { calfId: null }
      });
    }

    // Delete the breeding record
    await prisma.breedingRecord.delete({ where: { id } });
    
    res.status(204).end();
  } catch (error: any) {
    console.error('Error deleting breeding record:', error);
    return res.status(500).json({ 
      error: { 
        message: error.message || 'Error deleting breeding record',
        details: error
      } 
    });
  }
};