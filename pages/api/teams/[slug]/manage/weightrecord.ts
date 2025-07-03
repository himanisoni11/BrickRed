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
  const { animalId, ...data } = req.body;
  const animal = await prisma.animalHM.findUnique({ where: { id: animalId } });
  if (!animal || animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Resource does not belong to your team.' } });
  }

  const weight = await prisma.weightRecord.create({
    data: { ...data, animalId },
  });
  res.status(201).json({ data: weight });
};

const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id, ...data } = req.body;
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

  const updated = await prisma.weightRecord.update({ where: { id }, data });
  res.status(200).json({ data: updated });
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

  await prisma.weightRecord.delete({ where: { id } });
  res.status(204).end();
};
