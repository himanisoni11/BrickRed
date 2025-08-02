import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: { message: `Method ${req.method} Not Allowed` } });
  }

  try {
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
    throwIfNotAllowed(teamMember, 'TEAM', 'read');

    const team = await prisma.team.findUnique({ where: { slug }, select: { id: true } });
    if (!team)
      return res.status(404).json({ error: { message: 'Team not found.' } });

    // Get the balance sheet with its entries
    const balanceSheet = await prisma.balanceSheet.findFirst({
      where: { id: sheetId, teamId: team.id },
      include: {
        entries: {
          orderBy: { date: 'desc' }
        }
      }
    });
    
    if (!balanceSheet)
      return res.status(404).json({ error: { message: 'Balance sheet not found.' } });

    // Generate CSV content
    const headers = ['Type (ASSET/LIABILITY/EQUITY)', 'Name', 'Value', 'Description', 'Date'];
    const csvRows = [headers.join(',')];
    
    balanceSheet.entries.forEach(entry => {
      const row = [
        `"${entry.type}"`,
        `"${entry.name}"`,
        entry.value.toString(),
        `"${entry.description || ''}"`,
        `"${entry.date.toISOString().split('T')[0]}"`
      ];
      csvRows.push(row.join(','));
    });

    const csvContent = csvRows.join('\n');
    const fileName = `${balanceSheet.name.replace(/[^a-zA-Z0-9]/g, '_')}_export.csv`;

    // Set headers for file download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.status(200).send(csvContent);

  } catch (error: any) {
    console.error('Error exporting balance sheet:', error);
    res.status(error.status || 500).json({ error: { message: error.message || 'Something went wrong' } });
  }
}
