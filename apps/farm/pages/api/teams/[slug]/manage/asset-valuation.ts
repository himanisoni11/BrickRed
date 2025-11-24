import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { throwIfNoTeamAccess } from '@/models/team';
import { throwIfNotAllowed } from '@/models/user';

const prisma = new PrismaClient();

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  let { slug } = req.query;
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

  switch (req.method) {
    case 'GET':
      {
        const entries = await prisma.assetValuation.findMany({
          where: { teamId: team.id },
          orderBy: { date: 'desc' }
        });
        res.status(200).json({ data: entries });
      }
      break;
    case 'POST':
      {
        const { assetType, value, source, date } = req.body;
        if (!assetType || value === undefined) {
          return res.status(400).json({ error: { message: 'Missing required fields.' } });
        }
        const entry = await prisma.assetValuation.create({
          data: {
            teamId: team.id,
            assetType,
            value: Number(value),
            source,
            date: date ? new Date(date) : undefined
          }
        });
        res.status(201).json({ data: entry });
      }
      break;
    case 'PUT':
      {
        const { id, ...update } = req.body;
        if (!id) return res.status(400).json({ error: { message: 'Entry id required.' } });
        const entry = await prisma.assetValuation.update({
          where: { id },
          data: { ...update }
        });
        res.status(200).json({ data: entry });
      }
      break;
    case 'DELETE':
      {
        const { id } = req.body;
        if (!id) return res.status(400).json({ error: { message: 'Entry id required.' } });
        await prisma.assetValuation.delete({ where: { id } });
        res.status(204).end();
      }
      break;
    default:
      res.setHeader('Allow', ['GET', 'POST', 'PUT', 'DELETE']);
      res.status(405).json({ error: { message: `Method ${req.method} Not Allowed` } });
  }
}
