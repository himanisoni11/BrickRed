import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { throwIfNotAllowed } from '@/models/user';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { method } = req;
  try {
    switch (method) {
      case 'POST':
        await handlePOST(req, res);
        break;
      default:
        res.setHeader('Allow', ['POST']);
        res.status(405).json({ error: { message: `Method ${method} Not Allowed` } });
    }
  } catch (error: any) {
    res.status(error.status || 500).json({ error: { message: error.message || 'Something went wrong' } });
  } finally {
    await prisma.$disconnect();
  }
}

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

  const { amount, description, date, category } = req.body;

  if (!amount || !description || !date || !category) {
    return res.status(400).json({ error: { message: 'All fields are required.' } });
  }

  // Create expense record as an animal event
  const expenseEvent = await prisma.animalEvent.create({
    data: {
      teamId: team.id,
      eventType: 'OTHER',
      eventDate: new Date(date),
      cost: parseFloat(amount),
      notes: `Expense - ${category}: ${description}`,
      animalId: '' // Expense not tied to specific animal
    }
  });

  res.status(200).json({ 
    success: true, 
    data: expenseEvent,
    message: 'Expense recorded successfully'
  });
};
