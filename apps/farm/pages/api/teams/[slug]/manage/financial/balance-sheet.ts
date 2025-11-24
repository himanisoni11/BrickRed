import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { throwIfNotAllowed } from '@/models/user';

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
    prisma.balanceSheetEntry.count({ where: { teamId: team.id } }),
    prisma.balanceSheetEntry.findMany({
      where: { teamId: team.id },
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

  const entries = Array.isArray(req.body) ? req.body : [];
  if (!entries.length)
    return res.status(400).json({ error: { message: 'No entries provided.' } });

  // Enhanced CSV field mapping with multiple possible column names
  const mapped = entries.map((row: any) => {
    // Try multiple possible column names for type
    const type = row['Type (ASSET/LIABILITY/EQUITY)'] || 
                 row['Type'] || 
                 row['type'] || 
                 row['Account Type'] || 
                 row['Category'] ||
                 'ASSET'; // Default fallback

    // Try multiple possible column names for value
    const valueStr = row['Value'] || 
                     row['value'] || 
                     row['Amount'] || 
                     row['amount'] || 
                     '0';

    // Clean and parse the value
    const cleanValue = typeof valueStr === 'string' 
      ? valueStr.replace(/[$,]/g, '') // Remove $ and commas
      : valueStr;
    
    const parsedValue = parseFloat(cleanValue);
    const finalValue = isNaN(parsedValue) ? 0 : parsedValue;

    // Try multiple possible column names for name
    const name = row['Name'] || 
                 row['name'] || 
                 row['Account Name'] || 
                 row['Description'] || 
                 row['Item'] ||
                 'Unknown';

    // Try multiple possible column names for description
    const description = row['Description'] || 
                       row['description'] || 
                       row['Notes'] || 
                       row['details'] ||
                       '';

    // Try multiple possible column names for date
    const dateValue = row['Date'] || 
                     row['date'] || 
                     row['Transaction Date'] || 
                     new Date().toISOString();

    return {
      teamId: team.id,
      type: type.toUpperCase(), // Ensure uppercase for enum matching
      name,
      value: finalValue,
      description,
      date: new Date(dateValue),
    };
  });

  // Validate that all entries have required fields
  const invalidEntries = mapped.filter(entry => 
    !entry.type || 
    !['ASSET', 'LIABILITY', 'EQUITY'].includes(entry.type) ||
    !entry.name ||
    isNaN(entry.value)
  );

  if (invalidEntries.length > 0) {
    return res.status(400).json({ 
      error: { 
        message: `Invalid entries found. Please ensure all entries have valid Type (ASSET/LIABILITY/EQUITY), Name, and Value fields.`,
        invalidCount: invalidEntries.length,
        totalCount: mapped.length,
        sampleInvalidEntry: invalidEntries[0]
      } 
    });
  }

  const created = await prisma.balanceSheetEntry.createMany({ data: mapped });
  res.status(200).json({ success: true, count: created.count });
};
