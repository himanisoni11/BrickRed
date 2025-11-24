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

// List all Breeds (global across all teams)
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'read');

  // Fetch all breeds - note that breeds are global, not team-specific
  const breeds = await prisma.breed.findMany({
    orderBy: { name: 'asc' },
  });

  res.status(200).json({ data: breeds });
};

// Create a new Breed
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  if (!slug || typeof slug !== 'string') {
    return res
      .status(400)
      .json({ error: { message: 'Team slug is required.' } });
  }

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'create');

  // Validate required fields
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({
      error: { message: 'Breed name is required.' },
    });
  }

  try {
    const breed = await prisma.breed.create({ data: req.body });
    res.status(201).json({ data: breed });
  } catch (error: any) {
    // Handle unique constraint violations
    if (error.code === 'P2002') {
      return res.status(400).json({
        error: { message: 'A breed with this name already exists.' },
      });
    }
    throw error;
  }
};

// Update a Breed
const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'update');

  const { id, ...data } = req.body;
  if (!id)
    return res.status(400).json({ error: { message: 'Breed id is required' } });

  try {
    const breed = await prisma.breed.update({ where: { id }, data });
    res.status(200).json({ data: breed });
  } catch (error: any) {
    // Handle unique constraint violations
    if (error.code === 'P2002') {
      return res.status(400).json({
        error: { message: 'A breed with this name already exists.' },
      });
    }
    // Handle not found errors
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: { message: 'Breed not found.' },
      });
    }
    throw error;
  }
};

// Delete a Breed
const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];

  // Authentication check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'delete');

  const { id } = req.body;
  if (!id)
    return res.status(400).json({ error: { message: 'Breed id is required' } });

  try {
    // Check if the breed is in use by any animals
    const animalsUsingBreed = await prisma.animalHM.count({
      where: { breedId: id },
    });

    if (animalsUsingBreed > 0) {
      return res.status(400).json({
        error: {
          message: `Cannot delete breed: it is currently used by ${animalsUsingBreed} animal(s).`,
        },
      });
    }

    await prisma.breed.delete({ where: { id } });
    res.status(204).end();
  } catch (error: any) {
    // Handle not found errors
    if (error.code === 'P2025') {
      return res.status(404).json({
        error: { message: 'Breed not found.' },
      });
    }
    throw error;
  }
};
