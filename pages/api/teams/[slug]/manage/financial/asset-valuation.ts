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
      case 'POST':
        await handlePOST(req, res);
        break;
      default:
        res.setHeader('Allow', ['GET', 'POST']);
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

  const [total, entries] = await Promise.all([
    prisma.assetValuation.count({ where: { teamId: team.id } }),
    prisma.assetValuation.findMany({
      where: { teamId: team.id },
      include: {
        assetValuationSheet: {
          select: {
            id: true,
            name: true,
            fileName: true,
            uploadedAt: true,
          }
        }
      },
      orderBy: { date: 'desc' },
      skip: offsetNum,
      take: limitNum,
    }),
  ]);

  res.status(200).json({
    entries,
    meta: {
      total,
      limit: limitNum,
      offset: offsetNum,
    },
  });
};

const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ error: { message: 'Team slug is required.' } });
  }

  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res.status(401).json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'TEAM', 'create');

  const team = await prisma.team.findUnique({ where: { slug }, select: { id: true } });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Extract entries and fileName from request body
  const { entries, fileName } = req.body;
  const entriesArray = Array.isArray(entries) ? entries : Array.isArray(req.body) ? req.body : [];
  
  if (!entriesArray.length)
    return res.status(400).json({ error: { message: 'No entries provided.' } });

  // Create the AssetValuationSheet first
  const assetValuationSheet = await prisma.assetValuationSheet.create({
    data: {
      teamId: team.id,
      name: fileName ? fileName.replace(/\.[^/.]+$/, '') : `Asset Valuation ${new Date().toISOString().split('T')[0]}`,
      fileName: fileName || null,
    },
  });

  // Map CSV fields to DB fields and include the assetValuationSheetId
  const mapped = entriesArray.map((row: any) => ({
    teamId: team.id,
    assetValuationSheetId: assetValuationSheet.id,
    assetType: row['Asset Type'] || row.assetType,
    value: parseFloat(row['Value'] || row.value),
    source: row['Source'] || row.source,
    date: row['Date'] ? new Date(row['Date']) : new Date(),
  }));

  const created = await prisma.assetValuation.createMany({ data: mapped });
  res.status(200).json({ 
    success: true, 
    count: created.count,
    assetValuationSheet: {
      id: assetValuationSheet.id,
      name: assetValuationSheet.name,
      fileName: assetValuationSheet.fileName,
    }
  });
};
