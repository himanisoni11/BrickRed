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

  const entries = Array.isArray(req.body) ? req.body : [];
  if (!entries.length)
    return res.status(400).json({ error: { message: 'No entries provided.' } });

  // Map CSV fields to AnimalEvent fields
  const mapped = await Promise.all(entries.map(async (row: any) => {
    const cost = row['Cost'] || row.cost;
    const revenue = row['Revenue'] || row.revenue;
    const eventType = row['Event Type'] || row.eventType || 'OTHER';
    const animalTag = row['Animal Tag'] || row.animalTag;
    
    // Resolve animal ID from tag number if provided
    let animalId = ''; // Use empty string instead of null
    if (animalTag && animalTag.trim() !== '') {
      try {
        const animal = await prisma.animalHM.findFirst({
          where: {
            teamId: team.id,
            tagNumber: animalTag.trim()
          },
          select: { id: true }
        });
        animalId = animal?.id || ''; // Use empty string if not found
      } catch (error) {
        console.warn(`Could not find animal with tag: ${animalTag}`);
      }
    }
    
    return {
      teamId: team.id,
      eventDate: new Date(row['Date'] || row.date),
      eventType: eventType.toUpperCase(),
      cost: cost ? parseFloat(cost) : null,
      revenue: revenue ? parseFloat(revenue) : null,
      notes: row['Description'] || row.description || '',
      animalId: animalId, // Will be empty string for herd-level events
    };
  }));

  // Filter out invalid entries - Updated validation
  const validEntries = mapped.filter(entry => {
    // Check basic requirements
    const hasValidFinancials = (entry.cost !== null && entry.cost > 0) || (entry.revenue !== null && entry.revenue > 0);
    const hasValidEventType = ['PURCHASE', 'SALE', 'TREATMENT', 'VACCINATION', 'OTHER'].includes(entry.eventType);
    const hasValidDate = entry.eventDate;
    
    // For events that reference animals, warn if animal wasn't found but still allow the entry
    const animalTag = entries[mapped.indexOf(entry)]['Animal Tag'] || entries[mapped.indexOf(entry)].animalTag;
    if (animalTag && animalTag.trim() !== '' && entry.animalId === '') {
      console.warn(`Animal not found for tag: ${animalTag}, treating as herd-level event`);
    }
    
    return hasValidDate && hasValidFinancials && hasValidEventType;
  });

  if (validEntries.length === 0) {
    return res.status(400).json({ error: { message: 'No valid financial entries found.' } });
  }

  const created = await prisma.animalEvent.createMany({ data: validEntries });
  res.status(200).json({ success: true, count: created.count });
};
