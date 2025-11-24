import type { NextApiRequest, NextApiResponse } from 'next';
import { generatePasturePDF } from '@/utils/reportGenerators';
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

const handleGET = async (req: NextApiRequest, res: NextApiResponse) => {
  // PDF download endpoint
  if (req.query.downloadPdf) {
    const pastureId = req.query.downloadPdf as string;
    const pasture = await prisma.pasture.findUnique({
      where: { id: pastureId },
      include: {
        animals: {
          select: {
            tagNumber: true,
            name: true,
            sex: true,
            dateOfBirth: true,
            status: true,
          },
        },
      },
    });
    if (!pasture) {
      res.status(404).json({ error: 'Pasture not found' });
      return;
    }
    const pdfData = {
      name: pasture.name,
      description: pasture.description ?? undefined,
      location: pasture.location ?? undefined,
      sizeAcres: pasture.sizeAcres === null ? undefined : pasture.sizeAcres,
      currentCapacity: pasture.currentCapacity === null ? undefined : pasture.currentCapacity,
      maxCapacity: pasture.maxCapacity === null ? undefined : pasture.maxCapacity,
      notes: pasture.notes ?? undefined,
      animals: pasture.animals.map(a => ({
        tagNumber: a.tagNumber,
        name: a.name ?? undefined,
        sex: a.sex ? String(a.sex) : '',
        dateOfBirth: a.dateOfBirth.toISOString().slice(0, 10),
        status: a.status ? String(a.status) : '',
      })),
    };
    const pdfBuffer = await generatePasturePDF(pdfData);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Pasture_${pasture.name.replace(/\s+/g, '_')}.pdf"`);
    res.send(pdfBuffer);
    return;
  }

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
  // Optionally, filter pastures by team if you add a teamId to Pasture
  const pastures = await prisma.pasture.findMany();
  res.status(200).json({ data: pastures });
};

const handlePOST = async (req: NextApiRequest, res: NextApiResponse) => {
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
  const data = { ...req.body };
  // Ensure zoneId is set to null if empty string or undefined
  if ('zoneId' in data && !data.zoneId) {
    data.zoneId = null;
  }
  const pasture = await prisma.pasture.create({ data });
  res.status(201).json({ data: pasture });
};

const handlePUT = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id, ...updateData } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Pasture id is required' } });
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'update');
  // Ensure zoneId is set to null if empty string or undefined
  if ('zoneId' in updateData && !updateData.zoneId) {
    updateData.zoneId = null;
  }
  const pasture = await prisma.pasture.update({ where: { id }, data: updateData });
  res.status(200).json({ data: pasture });
};

const handleDELETE = async (req: NextApiRequest, res: NextApiResponse) => {
  let { slug } = req.query;
  if (Array.isArray(slug)) slug = slug[0];
  const { id } = req.body;
  if (!id)
    return res
      .status(400)
      .json({ error: { message: 'Pasture id is required' } });
  const teamMember = await throwIfNoTeamAccess(req, res);
  if (!teamMember)
    return res
      .status(401)
      .json({ error: { message: 'Authentication failed.' } });
  throwIfNotAllowed(teamMember, 'LOCATION', 'delete');
  await prisma.pasture.delete({ where: { id } });
  res.status(204).end();
};
