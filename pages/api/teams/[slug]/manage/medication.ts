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
  const { herdId } = req.query;
  
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }
  
  if (!herdId || typeof herdId !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Herd ID is required.' } });
  }
  
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'read');
  
  // Get team and verify herd belongs to team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Verify herd belongs to team
  const herd = await prisma.herd.findFirst({
    where: { 
      id: herdId,
      teamId: team.id 
    },
    select: { id: true },
  });
  if (!herd)
    return res.status(404).json({ error: { message: 'Herd not found or access denied.' } });

  // Get medications for this specific herd
  const meds = await prisma.medication.findMany({
    where: { herdId: herdId },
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
  
  // Get team to verify herd belongs to team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Validate required fields including herdId
  const { name, type, dosageForm, dosageInstructions, herdId } = req.body;
  if (!name || !type || !dosageForm || !dosageInstructions || !herdId) {
    return res.status(400).json({
      error: {
        message: 'Missing required fields: name, type, dosageForm, dosageInstructions, and herdId are required.',
      },
    });
  }

  // Verify herd belongs to team
  const herd = await prisma.herd.findFirst({
    where: { 
      id: herdId,
      teamId: team.id 
    },
    select: { id: true },
  });
  if (!herd)
    return res.status(404).json({ error: { message: 'Herd not found or access denied.' } });

  // Create medication with herd association (remove teamId, add herdId)
  const { teamId, ...medicationData } = req.body;
  const data = { ...medicationData, herdId };
  const med = await prisma.medication.create({ data });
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
  
  // Get team to ensure medication belongs to this team via herd
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the medication belongs to this team (via herd)
  const medication = await prisma.medication.findUnique({ 
    where: { id },
    select: { 
      id: true, 
      herdId: true,
      herd: {
        select: { teamId: true }
      }
    }
  });
  if (!medication || !medication.herd || medication.herd.teamId !== team.id) {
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
  
  // Get team to ensure medication belongs to this team via herd
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the medication belongs to this team (via herd)
  const medication = await prisma.medication.findUnique({ 
    where: { id },
    select: { 
      id: true, 
      herdId: true,
      herd: {
        select: { teamId: true }
      }
    }
  });
  if (!medication || !medication.herd || medication.herd.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Medication does not belong to your team.' } });
  }

  await prisma.medication.delete({ where: { id } });
  res.status(204).end();
};
