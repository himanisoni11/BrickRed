import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  try {
    switch (method) {
      case 'GET':
        await handleGET(req, res);
        break;
      case 'DELETE':
        await handleDELETE(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'DELETE']);
        res.status(405).json({ error: { message: `Method ${method} Not Allowed` } });
    }
  } catch (error: any) {
    res.status(error.status || 500).json({ error: { message: error.message || 'Something went wrong' } });
  }
}

const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug, offset = '0', limit = '10' } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ error: { message: 'Team slug is required.' } });
  }

  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res.status(401).json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'TEAM', 'read');

  const team = await prisma.team.findUnique({ where: { slug }, select: { id: true } });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  const offsetNum = Number(offset) || 0;
  const limitNum = Number(limit) || 10;

  const [total, sheets] = await Promise.all([
    prisma.assetValuationSheet.count({ where: { teamId: team.id } }),
    prisma.assetValuationSheet.findMany({
      where: { teamId: team.id },
      include: {
        _count: {
          select: { entries: true }
        }
      },
      orderBy: { uploadedAt: 'desc' },
      skip: offsetNum,
      take: limitNum,
    }),
  ]);

  res.status(200).json({
    sheets,
    meta: {
      total,
      limit: limitNum,
      offset: offsetNum,
    },
  });
};

const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug, sheetId } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (Array.isArray(sheetId)) sheetId = sheetId[0];
  
  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ error: { message: 'Team slug is required.' } });
  }
  
  if (!sheetId || typeof sheetId !== 'string') {
    return res.status(400).json({ error: { message: 'Sheet ID is required.' } });
  }

  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res.status(401).json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'TEAM', 'delete');

  const team = await prisma.team.findUnique({ where: { slug }, select: { id: true } });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Verify the sheet belongs to the team
  const sheet = await prisma.assetValuationSheet.findFirst({
    where: { id: sheetId, teamId: team.id }
  });
  
  if (!sheet)
    return res.status(404).json({ error: { message: 'Asset valuation sheet not found.' } });

  // Delete the sheet (entries will be set to null due to SetNull cascade)
  await prisma.assetValuationSheet.delete({
    where: { id: sheetId }
  });

  res.status(200).json({ success: true, message: 'Asset valuation sheet deleted successfully.' });
};
