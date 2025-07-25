import type { NextApiRequest, NextApiResponse } from 'next';
import { PrismaClient } from '@prisma/client';
import { generateAnimalTimelinePDF } from 'utils/reportGenerators';
import { throwIfNoTeamAccess } from 'models/team';
import { throwIfNotAllowed } from 'models/user';

const prisma = new PrismaClient();

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', ['GET']);
    return res.status(405).json({ error: { message: `Method ${req.method} Not Allowed` } });
  }

  try {
    let { slug } = req.query;
    const { animalId } = req.query;

    if (Array.isArray(slug)) slug = slug[0];
    if (!slug || typeof slug !== 'string') {
      return res.status(400).json({ error: { message: 'Team slug is required.' } });
    }
    if (!animalId || typeof animalId !== 'string') {
      return res.status(400).json({ error: { message: 'Animal ID is required.' } });
    }

    // Auth
    const teamMember = await throwIfNoTeamAccess(req, res);
    if (!teamMember)
      return res.status(401).json({ error: { message: 'Authentication failed.' } });
    throwIfNotAllowed(teamMember, 'LOCATION', 'read');

    // Get animal with details
    const animal = await prisma.animalHM.findFirst({
      where: { id: animalId },
      include: {
        breed: true,
        herd: true,
      },
    });
    if (!animal) {
      return res.status(404).json({ error: { message: 'Animal not found.' } });
    }

    // Get timeline events (reuse logic from animal-timeline API)
    // You may want to DRY this up, but for now, fetch events in order
    const healthRecords = await prisma.healthRecord.findMany({
      where: { animalId },
      select: {
        id: true,
        recordDate: true,
        type: true,
        diagnosis: true,
        notes: true,
        administeredBy: true,
        withdrawalDate: true,
        medication: { select: { name: true } },
        createdAt: true,
      },
      orderBy: { recordDate: 'desc' },
    });

    const weightRecords = await prisma.weightRecord.findMany({
      where: { animalId },
      select: {
        id: true,
        recordDate: true,
        weightLbs: true,
        notes: true,
        createdAt: true,
      },
      orderBy: { recordDate: 'desc' },
    });

    const breedingRecords = await prisma.breedingRecord.findMany({
      where: {
        OR: [
          { cowId: animalId },
          { sireId: animalId },
          { calfId: animalId },
        ],
      },
      select: {
        id: true,
        breedingDate: true,
        breedingType: true,
        calvingDate: true,
        calvingEase: true,
        calvingNotes: true,
        cow: { select: { id: true, tagNumber: true, name: true } },
        sire: { select: { id: true, tagNumber: true, name: true } },
        calf: { select: { id: true, tagNumber: true, name: true } },
        createdAt: true,
      },
      orderBy: { breedingDate: 'desc' },
    });

    // Offspring
    const offspring = await prisma.animalHM.findMany({
      where: {
        OR: [
          { damId: animalId },
          { sireId: animalId },
        ],
      },
      select: {
        id: true,
        tagNumber: true,
        name: true,
        status: true,
        damId: true,
        sireId: true,
        dateOfBirth: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { dateOfBirth: 'desc' },
    });

    // Timeline events (simplified, similar to animal-timeline)
    const timeline = [
      {
        date: animal.createdAt.toISOString(),
        eventType: 'Created',
        title: 'Animal Created',
        description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was added to the system`,
      },
      ...(animal.updatedAt.getTime() !== animal.createdAt.getTime()
        ? [{
            date: animal.updatedAt.toISOString(),
            eventType: 'Updated',
            title: 'Animal Updated',
            description: `Animal ${animal.tagNumber}${animal.name ? ` (${animal.name})` : ''} was updated`,
          }]
        : []),
      ...healthRecords.map(record => ({
        date: record.recordDate.toISOString(),
        eventType: 'HealthRecord',
        title: `Health: ${record.type}`,
        description: [
          record.diagnosis,
          record.notes,
          record.medication?.name ? `Medication: ${record.medication.name}` : '',
          record.administeredBy ? `Administered by: ${record.administeredBy}` : '',
          record.withdrawalDate ? `Withdrawal until: ${new Date(record.withdrawalDate).toLocaleDateString()}` : ''
        ].filter(Boolean).join(' - '),
      })),
      ...weightRecords.map(record => ({
        date: record.recordDate.toISOString(),
        eventType: 'WeightRecord',
        title: 'Weight Recorded',
        description: `${record.weightLbs} lbs${record.notes ? ` - ${record.notes}` : ''}`,
      })),
      ...breedingRecords.map(record => {
        let title = '';
        let description = '';
        if (record.cow.id === animalId) {
          title = record.calvingDate ? 'Calving' : 'Breeding';
          description = record.calvingDate
            ? `Calved${record.calf ? ` - Calf: ${record.calf.tagNumber}` : ''}`
            : `Bred with ${record.sire.tagNumber}${record.sire.name ? ` (${record.sire.name})` : ''}`;
          if (record.breedingType) description += ` - Type: ${record.breedingType}`;
          if (record.calvingEase) description += ` - Calving ease: ${record.calvingEase}`;
        } else if (record.sire.id === animalId) {
          title = 'Breeding (as Sire)';
          description = `Bred with ${record.cow.tagNumber}${record.cow.name ? ` (${record.cow.name})` : ''}`;
        } else if (record.calf?.id === animalId) {
          title = 'Birth';
          description = `Born to ${record.cow.tagNumber}${record.cow.name ? ` (${record.cow.name})` : ''}`;
        }
        return {
          date: (record.calvingDate || record.breedingDate).toISOString(),
          eventType: 'BreedingRecord',
          title,
          description,
        };
      }),
      ...offspring.map(child => ({
        date: child.dateOfBirth.toISOString(),
        eventType: 'Offspring',
        title: child.damId === animalId ? 'Calf Born' : 'Sired Calf',
        description: `${child.damId === animalId ? 'Gave birth to' : 'Sired'} calf ${child.tagNumber}${child.name ? ` (${child.name})` : ''}`,
      })),
    ].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    // Prepare animal info for PDF
    const pdfData = {
      tagNumber: animal.tagNumber,
      name: animal.name ?? undefined,
      sex: animal.sex ? String(animal.sex) : undefined,
      dateOfBirth: animal.dateOfBirth ? animal.dateOfBirth.toISOString().slice(0, 10) : undefined,
      status: animal.status ? String(animal.status) : undefined,
      breed: animal.breed?.name ?? undefined,
      herd: animal.herd?.name ?? undefined,
      classification: animal.classification ? String(animal.classification) : undefined,
      notes: animal.notes ?? undefined,
      timeline,
    };

    const pdfBuffer = await generateAnimalTimelinePDF(pdfData);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="Animal_${animal.tagNumber}_Timeline.pdf"`);
    res.send(pdfBuffer);
  } catch (error: any) {
    res.status(500).json({ error: { message: error.message || 'Internal server error' } });
  }
}
