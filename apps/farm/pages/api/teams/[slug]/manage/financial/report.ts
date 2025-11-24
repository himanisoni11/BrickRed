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
      default:
        res.setHeader('Allow', ['GET']);
        res.status(405).json({ error: { message: `Method ${method} Not Allowed` } });
    }
  } catch (error: any) {
    res.status(error.status || 500).json({ error: { message: error.message || 'Something went wrong' } });
  } finally {
    await prisma.$disconnect();
  }
}

const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug, format = 'csv' } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res.status(400).json({ error: { message: 'Team slug is required.' } });
  }

  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res.status(401).json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'TEAM', 'read');

  const team = await prisma.team.findUnique({ where: { slug }, select: { id: true, name: true } });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Get financial data
  const [animalEvents, animals, pastures] = await Promise.all([
    prisma.animalEvent.findMany({
      where: { 
        teamId: team.id,
        OR: [
          { cost: { not: null } },
          { revenue: { not: null } }
        ]
      },
      orderBy: { eventDate: 'desc' }
    }),
    prisma.animalHM.count({ where: { teamId: team.id } }),
    prisma.pasture.count({ where: { teamId: team.id } })
  ]);

  const totalRevenue = animalEvents.reduce((sum, event) => sum + (event.revenue || 0), 0);
  const totalExpenses = animalEvents.reduce((sum, event) => sum + (event.cost || 0), 0);
  const netProfit = totalRevenue - totalExpenses;

  if (format === 'csv') {
    const csvContent = `Financial Summary Report - ${team.name}
Generated: ${new Date().toLocaleDateString()}

Summary
Total Animals,${animals}
Total Pastures,${pastures}
Total Revenue,$${totalRevenue.toLocaleString()}
Total Expenses,$${totalExpenses.toLocaleString()}
Net Profit,$${netProfit.toLocaleString()}

Detailed Transactions
Date,Type,Amount,Description
${animalEvents.map(event => 
  `${event.eventDate.toISOString().split('T')[0]},${event.revenue ? 'Revenue' : 'Expense'},$${(event.revenue || event.cost || 0).toLocaleString()},"${event.notes || ''}"`
).join('\n')}`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="financial-report-${new Date().toISOString().split('T')[0]}.csv"`);
    res.status(200).send(csvContent);
  } else {
    res.status(200).json({
      summary: {
        totalAnimals: animals,
        totalPastures: pastures,
        totalRevenue,
        totalExpenses,
        netProfit
      },
      transactions: animalEvents.map(event => ({
        date: event.eventDate,
        type: event.revenue ? 'Revenue' : 'Expense',
        amount: event.revenue || event.cost || 0,
        description: event.notes || ''
      }))
    });
  }
};
