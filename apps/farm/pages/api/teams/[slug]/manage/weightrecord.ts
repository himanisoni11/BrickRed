import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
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

  // Find team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Only return weight records for animals belonging to this team
  const weights = await prisma.weightRecord.findMany({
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
    orderBy: {
      recordDate: 'desc',
    },
  });
  res.status(200).json({ data: weights });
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

  // Find team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the animal belongs to this team
  const { animalId, recordDate, weightLbs, notes } = req.body;
  
  if (!animalId || !recordDate || weightLbs === undefined) {
    return res
      .status(400)
      .json({ error: { message: 'animalId, recordDate, and weightLbs are required.' } });
  }
  
  const animal = await prisma.animalHM.findUnique({ where: { id: animalId } });
  if (!animal || animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Animal does not belong to your team.' } });
  }

  // Create weight record and animal event in a transaction
  const result = await prisma.$transaction(async (tx) => {
    // 1. Create the weight record
    const weight = await tx.weightRecord.create({
      data: {
        animalId,
        recordDate: new Date(recordDate),
        weightLbs: parseFloat(weightLbs),
        notes: notes || null,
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

    // 2. Create animal event and link to the weight record
    const animalEvent = await tx.animalEvent.create({
      data: {
        eventDate: new Date(recordDate),
        eventType: 'WEIGHT',
        animalId,
        notes: notes || null,
        teamId: team.id,
        recordType: 'WEIGHT',
        recordId: weight.id,
        metadata: { weightRecordId: weight.id }
      }
    });

    // 3. Update weight record with the animalEventId
    const updatedWeight = await tx.weightRecord.update({
      where: { id: weight.id },
      data: { animalEventId: animalEvent.id },
      include: {
        animal: {
          select: {
            tagNumber: true,
            name: true,
          },
        },
      },
    });

    return { weight: updatedWeight, animalEvent };
  });

  res.status(201).json({ data: result.weight });
};

const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id, animalId, recordDate, weightLbs, notes } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'WeightRecord id is required' } });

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

  // Ensure the weight record belongs to an animal of this team
  const weightRecord = await prisma.weightRecord.findUnique({
    where: { id },
    include: { animal: true },
  });
  if (!weightRecord || weightRecord.animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Resource does not belong to your team.' } });
  }

  // Prepare update data
  const updateData: any = {};
  if (animalId !== undefined) {
    // Verify the new animal belongs to this team
    const animal = await prisma.animalHM.findUnique({ where: { id: animalId } });
    if (!animal || animal.teamId !== team.id) {
      return res
        .status(403)
        .json({ error: { message: 'Forbidden: Animal does not belong to your team.' } });
    }
    updateData.animalId = animalId;
  }
  if (recordDate !== undefined) {
    updateData.recordDate = new Date(recordDate);
  }
  if (weightLbs !== undefined) {
    updateData.weightLbs = parseFloat(weightLbs);
  }
  if (notes !== undefined) {
    updateData.notes = notes || null;
  }

  // Update weight record and animal event in a transaction
  const result = await prisma.$transaction(async (tx) => {
    // 1. Update the weight record
    const updated = await tx.weightRecord.update({ 
      where: { id }, 
      data: updateData,
      include: {
        animal: {
          select: {
            tagNumber: true,
            name: true,
          },
        },
      },
    });

    // 2. Update or create the associated animal event
    if (updated.animalEventId) {
      // Update existing animal event
      await tx.animalEvent.update({
        where: { id: updated.animalEventId },
        data: {
          eventDate: updateData.recordDate || weightRecord.recordDate,
          animalId: updateData.animalId || weightRecord.animalId,
          notes: updateData.notes !== undefined ? updateData.notes : weightRecord.notes,
        }
      });
    } else {
      // Create new animal event
      const animalEvent = await tx.animalEvent.create({
        data: {
          eventDate: updateData.recordDate || weightRecord.recordDate,
          eventType: 'WEIGHT',
          animalId: updateData.animalId || weightRecord.animalId,
          notes: updateData.notes !== undefined ? updateData.notes : weightRecord.notes,
          teamId: team.id,
          recordType: 'WEIGHT',
          recordId: updated.id,
          metadata: { weightRecordId: updated.id }
        }
      });

      // Link the animal event to the weight record
      await tx.weightRecord.update({
        where: { id: updated.id },
        data: { animalEventId: animalEvent.id }
      });
    }

    return updated;
  });

  res.status(200).json({ data: result });
};

const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'WeightRecord id is required' } });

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

  // Ensure the weight record belongs to an animal of this team
  const weightRecord = await prisma.weightRecord.findUnique({
    where: { id },
    include: { animal: true },
  });
  if (!weightRecord || weightRecord.animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Resource does not belong to your team.' } });
  }

  // Delete weight record and linked animal event in a transaction
  await prisma.$transaction(async (tx) => {
    // Delete associated animal event if it exists
    if (weightRecord.animalEventId) {
      await tx.animalEvent.delete({ where: { id: weightRecord.animalEventId } });
    }
    
    // Delete the weight record
    await tx.weightRecord.delete({ where: { id } });
  });

  res.status(204).end();
};
