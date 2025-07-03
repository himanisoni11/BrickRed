import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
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

  // Create the breeding record
  const record = await prisma.breedingRecord.create({
    data: {
      cowId,
      sireId,
      breedingDate: new Date(breedingDate),
      breedingType,
      ...data,
    },
  });

  res.status(201).json({ data: record });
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
  if (data.breedingDate && typeof data.breedingDate === 'string') {
    data.breedingDate = new Date(data.breedingDate);
  }
  if (data.expectedCalvingDate && typeof data.expectedCalvingDate === 'string') {
    data.expectedCalvingDate = new Date(data.expectedCalvingDate);
  }
  if (data.pregnancyCheckDate && typeof data.pregnancyCheckDate === 'string') {
    data.pregnancyCheckDate = new Date(data.pregnancyCheckDate);
  }
  if (data.calvingDate && typeof data.calvingDate === 'string') {
    data.calvingDate = new Date(data.calvingDate);
  }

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

  // Update the record (no need to update cowId or sireId in PUT request for safety)
  const updateData = { ...data };
  const updated = await prisma.breedingRecord.update({
    where: { id },
    data: updateData,
    include: {
      cow: { select: { tagNumber: true, name: true } },
      sire: { select: { tagNumber: true, name: true } },
      calf: { select: { tagNumber: true, name: true, sex: true } },
    }
  });

  res.status(200).json({ data: updated });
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

  // Check if this record has a linked calf
  if (record.calfId) {
    // Unlink the calf rather than preventing deletion
    await prisma.breedingRecord.update({
      where: { id },
      data: { calfId: null }
    });
  }

  await prisma.breedingRecord.delete({ where: { id } });
  res.status(204).end();
};
