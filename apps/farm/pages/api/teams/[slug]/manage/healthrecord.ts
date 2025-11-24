import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient, AnimalEventType } from '@prisma/client';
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

const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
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
  const records = await prisma.healthRecord.findMany({
    where: {
      animal: {
        teamId: team.id,
      },
    },
    include: {
      animal: {
        select: {
          tagNumber: true,
          name: true,
        },
      },
    },
  });
  
  // Map database fields to frontend expected fields
  const mappedRecords = records.map(record => ({
    id: record.id,
    animalId: record.animalId,
    date: record.recordDate.toISOString(),
    recordType: record.type,
    description: record.diagnosis || '',
    treatmentGiven: '', // Not in schema, set as empty
    medication: record.medicationId || '',
    dosage: '', // Not in schema, set as empty
    performedBy: record.administeredBy || '',
    outcome: '', // Not in schema, set as empty
    followUpDate: record.withdrawalDate ? record.withdrawalDate.toISOString() : '',
    notes: record.notes || '',
    animal: record.animal,
  }));
  
  res.status(200).json({ data: mappedRecords });
};

const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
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
  
  const { animalId, date, recordType, description, ...otherData } = req.body;
  
  // Validate required fields
  if (!animalId || !date || !recordType || !description) {
    return res.status(400).json({
      error: {
        message: 'Missing required fields: animalId, date, recordType, and description are required.',
      },
    });
  }
  
  const animal = await prisma.animalHM.findUnique({ where: { id: animalId } });
  if (!animal || animal.teamId !== team.id) {
    return res.status(403).json({
      error: { message: 'Forbidden: Resource does not belong to your team.' },
    });
  }
  
  // Map frontend fields to database schema fields
  const mappedData = {
    animalId,
    recordDate: new Date(date),
    type: recordType as any,
    diagnosis: description,
    notes: otherData.notes || null,
    administeredBy: otherData.performedBy || null,
    cost: otherData.cost ? parseFloat(otherData.cost) : null,
    withdrawalDate: otherData.followUpDate ? new Date(otherData.followUpDate) : null,
    medicationId: otherData.medication || null,
  };

  // 1. Create HealthRecord
  const record = await prisma.healthRecord.create({
    data: mappedData,
  });

  // 2. Create AnimalEvent and link
  const animalEvent = await prisma.animalEvent.create({
    data: {
      eventDate: mappedData.recordDate,
      eventType: recordType === 'Vaccination' ? 'VACCINATION' : recordType === 'Treatment' ? 'TREATMENT' : recordType.toUpperCase(),
      notes: mappedData.notes,
      cost: mappedData.cost,
      animalId: mappedData.animalId,
      teamId: team.id,
      recordType: 'HEALTH',
      recordId: record.id,
      healthRecord: { connect: { id: record.id } },
    }
  });

  // 3. Link HealthRecord to AnimalEvent
  const updatedRecord = await prisma.healthRecord.update({
    where: { id: record.id },
    data: { animalEventId: animalEvent.id }
  });

  res.status(201).json({ data: { ...updatedRecord, animalEvent } });

  res.status(201).json({ data: { ...record, animalEventId: animalEvent.id } });
};

const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id, date, recordType, description, ...otherData } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'HealthRecord id is required' } });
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
  const record = await prisma.healthRecord.findUnique({
    where: { id },
    include: { animal: true },
  });
  if (!record || record.animal.teamId !== team.id) {
    return res.status(403).json({
      error: {
        message: 'Forbidden: HealthRecord does not belong to your team',
      },
    });
  }
  
  // Map frontend fields to database schema fields for update
  const mappedData = {
    ...(date && { recordDate: new Date(date) }),
    ...(recordType && { type: recordType as any }),
    ...(description && { diagnosis: description }),
    ...(otherData.notes !== undefined && { notes: otherData.notes || null }),
    ...(otherData.performedBy !== undefined && { administeredBy: otherData.performedBy || null }),
    ...(otherData.cost !== undefined && { cost: otherData.cost ? parseFloat(otherData.cost) : null }),
    ...(otherData.followUpDate !== undefined && { withdrawalDate: otherData.followUpDate ? new Date(otherData.followUpDate) : null }),
    ...(otherData.medication !== undefined && { medicationId: otherData.medication || null }),
  };

  // 1. Update HealthRecord
  const updated = await prisma.healthRecord.update({ where: { id }, data: mappedData });

  // 2. Find or create/update AnimalEvent
  let animalEvent;
  if (updated.animalEventId) {
    // Update existing AnimalEvent
    animalEvent = await prisma.animalEvent.update({
      where: { id: updated.animalEventId },
      data: {
        eventDate: mappedData.recordDate ?? updated.recordDate,
        eventType: recordType === 'Vaccination' ? 'VACCINATION' : recordType === 'Treatment' ? 'TREATMENT' : recordType?.toUpperCase() ?? updated.type,
        notes: mappedData.notes ?? updated.notes,
        cost: mappedData.cost ?? updated.cost,
        animalId: updated.animalId,
        teamId: team.id,
        recordType: 'HEALTH',
        recordId: updated.id,
        healthRecord: { connect: { id: updated.id } },
      }
    });
    // Link HealthRecord to AnimalEvent if not already linked
    if (!updated.animalEventId) {
      await prisma.healthRecord.update({
        where: { id: updated.id },
        data: { animalEventId: animalEvent.id }
      });
    }
  } else {
    // Create new AnimalEvent and link
    animalEvent = await prisma.animalEvent.create({
      data: {
        eventDate: mappedData.recordDate ?? updated.recordDate,
        eventType: recordType === 'Vaccination' ? 'VACCINATION' : recordType === 'Treatment' ? 'TREATMENT' : recordType?.toUpperCase() ?? updated.type,
        notes: mappedData.notes ?? updated.notes,
        cost: mappedData.cost ?? updated.cost,
        animalId: updated.animalId,
        teamId: team.id,
        recordType: 'HEALTH',
        recordId: updated.id,
        healthRecord: { connect: { id: updated.id } },
      }
    });
    if (animalEvent && animalEvent.id) {
      await prisma.healthRecord.update({
        where: { id: updated.id },
        data: { animalEventId: animalEvent.id }
      });
    }
  }

  res.status(200).json({ data: { ...updated, animalEvent } });
};

const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'HealthRecord id is required' } });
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
  const record = await prisma.healthRecord.findUnique({
    where: { id },
    include: { animal: true },
  });
  if (!record || record.animal.teamId !== team.id) {
    return res.status(403).json({
      error: {
        message: 'Forbidden: HealthRecord does not belong to your team',
      },
    });
  }
  // Delete linked AnimalEvent if exists
  if (record.animalEventId) {
    await prisma.animalEvent.delete({ where: { id: record.animalEventId } });
  }
  await prisma.healthRecord.delete({ where: { id } });
  res.status(204).end();
};
