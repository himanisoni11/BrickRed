import { NextApiRequest, NextApiResponse } from 'next';
import { addPPEComplianceRecord } from '../external/addPPEHelper';
import { withApiKeyAuth } from '../auth/externalApiGaurd';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Get all PPE teams
    const { prisma } = await import('../../../dynamicSeeding/utils/helpers');
    
    const ppeTeams = await prisma.team.findMany({
      where: { TenantType: { name: 'PPE' } },
      include: {
        teamPPEItem: { 
          where: { active: true },
          include: { ppeItem: true }
        }
      }
    });

    let totalRecords = 0;
    const results: Array<{ teamId: string; teamName: string; recordsCreated: number }> = [];

    for (const team of ppeTeams) {
      // Get filter devices for this team
      const filterDevices = await prisma.filterDevice.findMany({
        where: {
          device: { zone: { location: { teamId: team.id } } }
        }
      });

      if (filterDevices.length === 0) continue;

      // Generate 4-5 random compliance records
      const recordsToCreate = Math.floor(Math.random() * 2) + 4;
      
      for (let i = 0; i < recordsToCreate; i++) {
        const filterDevice = filterDevices[Math.floor(Math.random() * filterDevices.length)];
        const workerId = `W-${String(Math.floor(Math.random() * 9999) + 1).padStart(4, '0')}`;
        
        // Random compliances
        const compliances: Record<string, string> = {};
        team.teamPPEItem.forEach(item => {
          const key = `${item.ppeItem.name.replace(/\s+/g, '')}Compliance`;
          compliances[key] = Math.random() > 0.3 ? 'Yes' : 'No';
        });

        await addPPEComplianceRecord({
          workerid: workerId,
          filterid: filterDevice.filterId,
          timestamp: new Date().toISOString(),
          compliances,
          event_image_perma_url: Math.random() < 0.3 ? 
            `https://example.com/image-${Date.now()}.jpg` : null
        });
      }

      totalRecords += recordsToCreate;
      results.push({ teamId: team.id, teamName: team.name, recordsCreated: recordsToCreate });
    }

    await prisma.$disconnect();

    return res.status(200).json({
      success: true,
      message: 'Hourly PPE compliance data generated',
      totalRecords,
      results
    });

  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export default withApiKeyAuth(handler);
