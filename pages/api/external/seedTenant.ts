import { NextApiRequest, NextApiResponse } from 'next';
import { withApiKeyAuth } from '../auth/externalApiGaurd';
import { ensureTenantTypes } from '../../../dynamicSeeding/modules/tenantType';
import { createTeam, createAdminRole } from '../../../dynamicSeeding/modules/team';
import { createAdminUser } from '../../../dynamicSeeding/modules/users';
import { createLocations } from '../../../dynamicSeeding/modules/locations';
import { createZonesAndDevices } from '../../../dynamicSeeding/modules/devices';
import { createPPEItems, associatePPEItemsWithTeam } from '../../../dynamicSeeding/modules/ppeItems';
import { createLivestockItems, associateLivestockWithTeam, createAnimalCounts } from '../../../dynamicSeeding/modules/livestock';
import { createFilterDevices } from '../../../dynamicSeeding/modules/filters';
import { generateComplianceData } from '../../../dynamicSeeding/modules/complianceData';
import { generateLivestockDetectionData } from '../../../dynamicSeeding/modules/livestockDetections';
import { seedHerdManagementData } from '../../../dynamicSeeding/modules/herdManagement';
import { seedLicenseData } from '../../../dynamicSeeding/modules/licenses';
import { prisma } from '../../../dynamicSeeding/utils/helpers';

interface SeedingConfig {
  TENANT_TYPE: 'PPE' | 'Farm';
  COMPANY_NAME: string;
  COMPANY_SLUG?: string;
  COMPANY_DOMAIN?: string;
  THEME?: {
    primaryColor: string;
    secondaryColor: string;
    logo?: string;
  };
  ADMIN_USER?: {
    firstName: string;
    lastName: string;
    email?: string;
    password: string;
  };
  DATA_VOLUME?: {
    locations: number;
    zonesPerLocation: number;
    devicesPerZone: number;
    workersCount: number;
    livestockCount: number;
    ppeItemsCount: number;
    animalCount: number;
    pastureCount: number;
    herdCount: number;
  };
  DATABASE_OPTIONS?: {
    cleanBeforeSeeding: boolean;
  };
}

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const config: SeedingConfig = req.body;
    
    // Validate required fields
    if (!config.TENANT_TYPE || !config.COMPANY_NAME) {
      return res.status(400).json({ 
        error: 'Missing required fields', 
        details: 'TENANT_TYPE and COMPANY_NAME are required' 
      });
    }
    
    if (!['PPE', 'Farm'].includes(config.TENANT_TYPE)) {
      return res.status(400).json({ 
        error: 'Invalid tenant type', 
        details: 'TENANT_TYPE must be either "PPE" or "Farm"' 
      });
    }

    console.log('Starting dynamic seeding process...');
    console.log(`Tenant type: ${config.TENANT_TYPE}`);
    console.log(`Company: ${config.COMPANY_NAME}`);
    
    // Step 1: Ensure tenant types exist
    await ensureTenantTypes();
    
    // Step 2: Create team - THIS CREATES THE TEAM
    const team = await createTeamWithConfig(config);
    
    // Step 3: Create admin role and user - THIS CREATES THE ADMIN USER
    const adminRole = await createAdminRole(team.id);
    const adminUser = await createAdminUserWithConfig(team.id, team.domain || 'example.com', adminRole.id, config);
    
    let result;
    
    if (config.TENANT_TYPE === 'PPE') {
      result = await seedPPETenantWithConfig(team, config);
    } else if (config.TENANT_TYPE === 'Farm') {
      result = await seedFarmTenantWithConfig(team, config);
    }
    
    console.log('Dynamic seeding completed successfully!');
    
    return res.status(201).json({ 
      success: true, 
      message: 'Tenant seeded successfully',
      data: {
        tenantType: config.TENANT_TYPE,
        companyName: config.COMPANY_NAME,
        teamId: team.id,           // Returns the created team ID
        adminUserId: adminUser.id, // Returns the created admin user ID
        seedingCompleted: true,
        timestamp: new Date().toISOString(),
        result
      }
    });
    
  } catch (error) {
    console.error('Error seeding tenant:', error);
    return res.status(500).json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    });
  } finally {
    await prisma.$disconnect();
  }
}

// This function creates the team with your config
async function createTeamWithConfig(config: SeedingConfig) {
  const { createSlug, createDomain } = await import('../../../dynamicSeeding/utils/helpers');
  const { getTenantType } = await import('../../../dynamicSeeding/modules/tenantType');
  
  console.log(`Creating ${config.TENANT_TYPE} team...`);
  
  const tenantTypeEntity = await getTenantType(config.TENANT_TYPE);
  const slug = config.COMPANY_SLUG || createSlug(config.COMPANY_NAME);
  const domain = config.COMPANY_DOMAIN || createDomain(slug);
  
  const team = await prisma.team.create({
    data: {
      name: config.COMPANY_NAME,
      slug,
      domain,
      defaultRole: 'MEMBER',
      tenantTypeId: tenantTypeEntity.id,
      theme: {
        create: {
          primaryColor: config.THEME?.primaryColor || '#bb1f26',
          secondaryColor: config.THEME?.secondaryColor || '#17365e',
          logo: config.THEME?.logo || null,
        },
      },
    },
    include: {
      theme: true,
    },
  });
  
  console.log(`Created team: ${team.name} (${team.slug}) with ${config.TENANT_TYPE} tenant type`);
  return team;
}

// This function creates the admin user with your config
async function createAdminUserWithConfig(teamId: string, teamDomain: string, teamRoleId: string, config: SeedingConfig) {
  const { hashPassword, createEmail } = await import('../../../dynamicSeeding/utils/helpers');
  
  console.log(`Creating admin user for team ${teamId}...`);

  const adminConfig = config.ADMIN_USER || {
    firstName: 'Admin',
    lastName: 'User',
    password: '1234567890'
  };
  
  const email = adminConfig.email || createEmail(adminConfig.firstName, teamDomain);
  const password = await hashPassword(adminConfig.password);
  
  const user = await prisma.user.create({
    data: {
      name: `${adminConfig.firstName} ${adminConfig.lastName}`,
      firstName: adminConfig.firstName,
      lastName: adminConfig.lastName,
      email,
      password,
      TeamMember: {
        create: {
          teamId,
          role: 'ADMIN',
          teamRoleId,
        },
      },
    },
  });
  
  console.log(`Created admin user: ${user.name} (${user.email})`);
  return user;
}

async function seedPPETenantWithConfig(team: any, config: SeedingConfig) {
  console.log('Seeding PPE tenant...');
  
  // Use config values or defaults
  const dataVolume = config.DATA_VOLUME || {
    locations: 5,
    zonesPerLocation: 2,
    devicesPerZone: 1,
    workersCount: 10,
    ppeItemsCount: 3
  };
  
  // Create PPE items and associate with team
  await createPPEItems();
  const activeItems = await associatePPEItemsWithTeam(team.id);
  
  // Create locations
  const locations = await createLocations(team.id, 'PPE');
  
  // Create zones and devices
  const { zones, devices } = await createZonesAndDevices(locations, 'PPE');
  
  // Create filter devices
  const filterDevices = await createFilterDevices(team.id);
  
  // Generate compliance data
  await generateComplianceData(team.id);
  
  // Seed license data
  const licenseData = await seedLicenseData(team.id, 'PPE');
  
  return {
    team,
    locations,
    zones,
    devices,
    filterDevices,
    activeItems,
    licenseData,
  };
}

async function seedFarmTenantWithConfig(team: any, config: SeedingConfig) {
  console.log('Seeding Farm tenant...');
  
  // Use config values or defaults
  const dataVolume = config.DATA_VOLUME || {
    locations: 5,
    zonesPerLocation: 2,
    devicesPerZone: 1,
    livestockCount: 3,
    animalCount: 50
  };
  
  // Create livestock items and associate with team
  await createLivestockItems();
  const activeItems = await associateLivestockWithTeam(team.id);
  
  // Create locations
  const locations = await createLocations(team.id, 'Farm');
  
  // Create zones and devices
  const { zones, devices } = await createZonesAndDevices(locations, 'Farm');
  
  // Create filter devices
  const filterDevices = await createFilterDevices(team.id);
  
  // Create animal counts for locations
  const animals = await createAnimalCounts(locations, activeItems);
  
  // Generate livestock detection data
  const livestockDetections = await generateLivestockDetectionData(team.id);
  
  // Seed herd management data
  const herdManagementData = await seedHerdManagementData(team.id);
  
  // Seed license data
  const licenseData = await seedLicenseData(team.id, 'Farm');
  
  return {
    team,
    locations,
    zones,
    devices,
    filterDevices,
    activeItems,
    animals,
    livestockDetections,
    herdManagementData,
    licenseData,
  };
}

export default withApiKeyAuth(handler);
