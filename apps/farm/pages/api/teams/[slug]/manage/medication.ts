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
  
  // Get team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Get medications for this team
  const meds = await prisma.medication.findMany({
    where: { 
      teamId: team.id
    },
    orderBy: { createdAt: 'desc' },
  });
  res.status(200).json({ data: meds });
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
  
  // Get team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Validate required fields
  const { name, type, dosageForm, dosageInstructions } = req.body;
  if (!name || !type || !dosageForm || !dosageInstructions) {
    return res.status(400).json({
      error: {
        message: 'Missing required fields: name, type, dosageForm, and dosageInstructions are required.',
      },
    });
  }

  // Create medication associated with team
  const medicationData = { ...req.body, teamId: team.id };
  const med = await prisma.medication.create({ data: medicationData });
  res.status(201).json({ data: med });
};

const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id, ...data } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Medication id is required' } });
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'update');
  
  // Get team to ensure medication belongs to this team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the medication belongs to this team
  const medication = await prisma.medication.findUnique({ 
    where: { id },
    select: { 
      id: true, 
      teamId: true
    }
  });
  if (!medication || medication.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Medication does not belong to your team.' } });
  }

  const med = await prisma.medication.update({ where: { id }, data });
  res.status(200).json({ data: med });
};

const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Medication id is required' } });
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'delete');
  
  // Get team to ensure medication belongs to this team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the medication belongs to this team
  const medication = await prisma.medication.findUnique({ 
    where: { id },
    select: { 
      id: true, 
      teamId: true
    }
  });
  if (!medication || medication.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Medication does not belong to your team.' } });
  }

  await prisma.medication.delete({ where: { id } });
  res.status(204).end();
};
