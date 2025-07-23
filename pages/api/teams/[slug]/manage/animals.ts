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

// List all AnimalHM for the team
const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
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
    throwIfNotAllowed(teamMember, 'LOCATION', 'read');

    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!team)
      return res.status(404).json({ error: { message: 'Team not found.' } });

    // Parse query parameters
    const {
      status,
      sex,
      breedId,
      currentPastureId,
      herdId,
      classification,
      tagNumber,
      name,
      search,
      limit = '20',
      offset = '0',
      sort = 'tagNumber',
      order = 'asc',
      includeBreed = 'false',
      includeHerd = 'false',
      includePasture = 'false',
    } = req.query;

    // Build where conditions
    const where: any = { teamId: team.id };
    
    // Add filters if they exist
    if (status) where.status = Array.isArray(status) ? { in: status } : status;
    if (sex) where.sex = Array.isArray(sex) ? { in: sex } : sex;
    if (breedId) where.breedId = Array.isArray(breedId) ? { in: breedId } : breedId;
    if (currentPastureId) where.currentPastureId = Array.isArray(currentPastureId) ? { in: currentPastureId } : currentPastureId;
    if (herdId) where.herdId = Array.isArray(herdId) ? { in: herdId } : herdId;
    if (classification) where.classification = Array.isArray(classification) ? { in: classification } : classification;
    
    // Search filters - support both individual and combined search
    if (search) {
      // General search across both tagNumber and name
      const searchTerm = Array.isArray(search) ? search[0] : search;
      where.OR = [
        { tagNumber: { contains: searchTerm, mode: 'insensitive' } },
        { name: { contains: searchTerm, mode: 'insensitive' } }
      ];
    } else {
      // Individual field searches (for backward compatibility)
      if (tagNumber) where.tagNumber = { contains: Array.isArray(tagNumber) ? tagNumber[0] : tagNumber, mode: 'insensitive' };
      if (name) where.name = { contains: Array.isArray(name) ? name[0] : name, mode: 'insensitive' };
    }

    // Build include options for related data
    const include: any = {};
    if (includeBreed === 'true') include.breed = true;
    if (includeHerd === 'true') include.herd = true;
    if (includePasture === 'true') include.currentPasture = true;
    
    // Parse pagination parameters
    const limitNum = parseInt(Array.isArray(limit) ? limit[0] : limit, 10);
    const offsetNum = parseInt(Array.isArray(offset) ? offset[0] : offset, 10);
    
    // Parse sort parameters
    const sortField = Array.isArray(sort) ? sort[0] : sort;
    const sortOrder = Array.isArray(order) ? order[0] : order;
    
    // Validate sort field is valid
    const validSortFields = ['id', 'tagNumber', 'name', 'sex', 'dateOfBirth', 'status', 'createdAt', 'updatedAt'];
    if (!validSortFields.includes(sortField)) {
      return res.status(400).json({ 
        error: { message: `Invalid sort field. Valid options are: ${validSortFields.join(', ')}` }
      });
    }

    // Execute query with all parameters
    const [animals, total] = await Promise.all([
      prisma.animalHM.findMany({
        where,
        include: Object.keys(include).length > 0 ? include : undefined,
        orderBy: { [sortField]: sortOrder.toLowerCase() === 'desc' ? 'desc' : 'asc' },
        skip: offsetNum,
        take: limitNum,
      }),
      prisma.animalHM.count({ where })
    ]);

    // Return data with pagination metadata
    res.status(200).json({
      data: animals,
      meta: {
        total,
        limit: limitNum,
        offset: offsetNum,
        sort: sortField,
        order: sortOrder.toLowerCase(),
      }
    });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: { message: error.message || 'Internal server error' } });
  }
};

// Create a new AnimalHM
const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
  try {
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
    const team = await prisma.team.findUnique({
      where: { slug },
      select: { id: true },
    });
    if (!team)
      return res.status(404).json({ error: { message: 'Team not found.' } });

    // Validate required fields - breedId removed from required list
    const { tagNumber, sex, dateOfBirth } = req.body;
    if (!tagNumber || !sex || !dateOfBirth) {
      return res.status(400).json({
        error: {
          message:
            'Missing required fields: tagNumber, sex, dateOfBirth are required.',
        },
      });
    }

    const data = { ...req.body, teamId: team.id };

    // If herdId is provided, validate that herd belongs to this team
    if (data.herdId) {
      const herd = await prisma.herd.findFirst({
        where: { id: data.herdId, teamId: team.id },
      });
      if (!herd)
        return res
          .status(400)
          .json({ error: { message: 'Invalid herdId for this team' } });
    }

    const animal = await prisma.animalHM.create({ data });
    res.status(201).json({ data: animal });
  } catch (error: any) {
    res
      .status(500)
      .json({ error: { message: error.message || 'Internal server error' } });
  }
};

// Update an AnimalHM by id
const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id, ...data } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Animal id is required' } });

  // Auth check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'update');

  // Find team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the animal belongs to this team
  const animal = await prisma.animalHM.findUnique({ where: { id } });
  if (!animal || animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Resource does not belong to your team.' } });
  }

  // If herdId is provided, optionally validate that herd belongs to this team
  if (data.herdId) {
    const herd = await prisma.herd.findUnique({
      where: { id: data.herdId, teamId: team.id },
    });
    if (!herd)
      return res
        .status(400)
        .json({ error: { message: 'Invalid herdId for this team' } });
  }

  const updated = await prisma.animalHM.update({ where: { id }, data });
  res.status(200).json({ data: updated });
};

// Delete an AnimalHM by id
const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Animal id is required' } });

  // Auth check
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'delete');

  // Find team
  const team = await prisma.team.findUnique({
    where: { slug },
    select: { id: true },
  });
  if (!team)
    return res.status(404).json({ error: { message: 'Team not found.' } });

  // Ensure the animal belongs to this team
  const animal = await prisma.animalHM.findUnique({ where: { id } });
  if (!animal || animal.teamId !== team.id) {
    return res
      .status(403)
      .json({ error: { message: 'Forbidden: Resource does not belong to your team.' } });
  }

  await prisma.animalHM.delete({ where: { id } });
  res.status(204).end();
};
