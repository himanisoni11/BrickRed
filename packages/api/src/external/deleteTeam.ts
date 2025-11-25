import { NextApiRequest, NextApiResponse } from 'next';
import { withApiKeyAuth } from '../auth/externalApiGaurd';
import { prisma } from '../../../../dynamicSeeding/utils/helpers';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'DELETE') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const { teamId } = req.query;
    
    if (!teamId || typeof teamId !== 'string') {
      return res.status(400).json({ 
        error: 'Missing required parameter', 
        details: 'teamId is required' 
      });
    }
    
    // Check if team exists
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      select: { id: true, name: true, slug: true }
    });
    
    if (!team) {
      return res.status(404).json({ 
        error: 'Team not found', 
        details: `No team found with ID: ${teamId}` 
      });
    }
    
    // Check for active subscriptions or other constraints
    const activeSubscriptions = await prisma.subscription.findMany({
      where: {
        customerId: team.id,
        active: true,
        endDate: { gt: new Date() }
      }
    });
    
    if (activeSubscriptions.length > 0) {
      return res.status(400).json({
        error: 'Cannot delete team with active subscriptions',
        details: `Team has ${activeSubscriptions.length} active subscription(s). Cancel them first.`,
        activeSubscriptions: activeSubscriptions.map(s => ({ id: s.id, endDate: s.endDate }))
      });
    }
    
    // Delete team and related data in correct order
    await deleteTeamData(teamId);
    
    return res.status(200).json({ 
      success: true, 
      message: 'Team deleted successfully',
      data: {
        teamId: team.id,
        teamName: team.name,
        teamSlug: team.slug,
        deletedAt: new Date().toISOString()
      }
    });
    
  } catch (error) {
    console.error('Error deleting team:', error);
    return res.status(500).json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}

/**
 * Delete team and all related data in proper order
 */
async function deleteTeamData(teamId: string) {
  console.log(`Deleting team data for: ${teamId}`);
  
  // Delete in reverse order of dependencies
  await prisma.pPECompliance.deleteMany({ where: { filterDevice: { device: { zone: { location: { teamId } } } } } });
  await prisma.livestockDetection.deleteMany({ where: { teamId } });
  await prisma.animalEvent.deleteMany({ where: { teamId } });
  await prisma.batchEvent.deleteMany({ where: { teamId } });
  await prisma.weightRecord.deleteMany({ where: { animal: { teamId } } });
  await prisma.healthRecord.deleteMany({ where: { animal: { teamId } } });
  await prisma.breedingRecord.deleteMany({ where: { cow: { teamId } } });
  await prisma.animalHM.deleteMany({ where: { teamId } });
  await prisma.pasture.deleteMany({ where: { teamId } });
  await prisma.herd.deleteMany({ where: { teamId } });
  await prisma.medication.deleteMany({ where: { teamId } });
  await prisma.breed.deleteMany({});
  await prisma.filterDevice.deleteMany({ where: { device: { zone: { location: { teamId } } } } });
  await prisma.teamPPEItem.deleteMany({ where: { teamId } });
  await prisma.teamLivestockItem.deleteMany({ where: { teamId } });
  await prisma.animal.deleteMany({ where: { Location: { teamId } } });
  await prisma.device.deleteMany({ where: { zone: { location: { teamId } } } });
  await prisma.zone.deleteMany({ where: { location: { teamId } } });
  await prisma.location.deleteMany({ where: { teamId } });
  await prisma.purchasedLicense.deleteMany({ where: { teamId } });
  await prisma.license.deleteMany({ where: { teamId } });
  await prisma.invitation.deleteMany({ where: { teamId } });
  await prisma.apiKey.deleteMany({ where: { teamId } });
  await prisma.subscription.deleteMany({ where: { customerId: teamId } });
  
  // Handle team members - only delete users if they don't belong to other teams
  const teamMembers = await prisma.user.findMany({
    where: { TeamMember: { some: { teamId } } },
    include: { TeamMember: true }
  });
  
  for (const user of teamMembers) {
    if (user.TeamMember.length === 1) {
      // User only belongs to this team, delete the user
      await prisma.user.delete({ where: { id: user.id } });
    } else {
      // User belongs to other teams, just remove from this team
      await prisma.teamMember.deleteMany({ where: { userId: user.id, teamId } });
    }
  }
  
  await prisma.teamRole.deleteMany({ where: { teamId } });
  await prisma.theme.deleteMany({ where: { team: { id: teamId } } });
  
  // Finally delete the team
  await prisma.team.delete({ where: { id: teamId } });
  
  console.log(`Team ${teamId} and all related data deleted successfully`);
}

export default withApiKeyAuth(handler);
