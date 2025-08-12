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
  TIME_RANGE?: {
    daysOfData: number;
    entriesPerDay: {
      min: number;
      max: number;
    };
  };
  RANDOMIZATION?: {
    deviceOfflineChance: number;
    complianceViolationChance: number;
    livestockConfidenceRange: { min: number; max: number };
    healthRecordsPerAnimal: { min: number; max: number };
    weightRecordsPerAnimal: { min: number; max: number };
    breedingSuccessRate: number;
  };
  FILTER_DEVICES?: {
    create: boolean;
  };
  HERD_MANAGEMENT?: {
    enabled: boolean;
    createBreeds: boolean;
    createMedications: boolean;
    createBreedingRecords: boolean;
    createHealthRecords: boolean;
    createWeightRecords: boolean;
    ageRangeForCattle: {
      bulls: { min: number; max: number };
      cows: { min: number; max: number };
      calves: { max: number };
    };
    animalEvents: {
      enabled: boolean;
      eventsPerDay: { min: number; max: number };
    };
  };
  LIVESTOCK_DETECTION?: {
    enabled: boolean;
    detectionsPerDay: { min: number; max: number };
    countRange: { min: number; max: number };
    modifiedDetectionChance: number;
  };
  DATABASE_OPTIONS?: {
    cleanBeforeSeeding: boolean;
  };
}

// Narrow config the modules need
type SeederConfig = {
  DATA_VOLUME?: {
    locations?: number;
    zonesPerLocation?: number;
    devicesPerZone?: number;
    workersCount?: number;
    livestockCount?: number;
    ppeItemsCount?: number;
    animalCount?: number;
    pastureCount?: number;
    herdCount?: number;
  };
  TIME_RANGE?: {
    daysOfData?: number;
    entriesPerDay?: { min?: number; max?: number };
  };
  RANDOMIZATION?: {
    deviceOfflineChance?: number;
    complianceViolationChance?: number;
    livestockConfidenceRange?: { min?: number; max?: number };
    healthRecordsPerAnimal?: { min?: number; max?: number };
    weightRecordsPerAnimal?: { min?: number; max?: number };
    breedingSuccessRate?: number;
  };
  FILTER_DEVICES?: { create?: boolean };
  HERD_MANAGEMENT?: {
    enabled?: boolean;
    createBreeds?: boolean;
    createMedications?: boolean;
    createBreedingRecords?: boolean;
    createHealthRecords?: boolean;
    createWeightRecords?: boolean;
    ageRangeForCattle?: {
      bulls?: { min?: number; max?: number };
      cows?: { min?: number; max?: number };
      calves?: { max?: number };
    };
    animalEvents?: { enabled?: boolean; eventsPerDay?: { min?: number; max?: number } };
  };
  LIVESTOCK_DETECTION?: {
    enabled?: boolean;
    detectionsPerDay?: { min?: number; max?: number };
    countRange?: { min?: number; max?: number };
    modifiedDetectionChance?: number;
  };
};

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
    
    // Step: find or create team, admin role, and admin user (unchanged)
    const existingTeam = await findExistingTeam(config.COMPANY_NAME, config.TENANT_TYPE);
    let team; let adminRole; let adminUser; let result;
    const isNewTeam = !existingTeam;

    if (existingTeam) {
      console.log(`Found existing team: ${existingTeam.name} (${existingTeam.id})`);
      team = existingTeam;
      
      // Get existing admin role
      adminRole = await prisma.teamRole.findFirst({
        where: { teamId: team.id, name: 'Administrator' }
      });
      
      if (!adminRole) {
        adminRole = await createAdminRole(team.id);
      }
      
      // Check if admin user with different details should be added
      adminUser = await addAdminUserIfDifferent(existingTeam, adminRole.id, config);
      
      // Re-seed using per-request cfg
      if (config.TENANT_TYPE === 'PPE') {
        result = await seedPPETenantWithConfig(team, config as unknown as SeederConfig);
      } else {
        result = await seedFarmTenantWithConfig(team, config as unknown as SeederConfig);
      }
    } else {
      // Create new team
      team = await createTeamWithConfig(config);
      adminRole = await createAdminRole(team.id);
      adminUser = await createAdminUserWithConfig(team.id, team.domain || 'example.com', adminRole.id, config);
      
      if (config.TENANT_TYPE === 'PPE') {
        result = await seedPPETenantWithConfig(team, config as unknown as SeederConfig);
      } else {
        result = await seedFarmTenantWithConfig(team, config as unknown as SeederConfig);
      }
    }
    
    console.log('Dynamic seeding completed successfully!');
    
    return res.status(201).json({ 
      success: true, 
      message: isNewTeam ? 'Tenant seeded successfully' : 'Existing tenant updated with new configuration and admin user',
      data: {
        tenantType: config.TENANT_TYPE,
        companyName: config.COMPANY_NAME,
        teamId: team.id,
        adminUserId: adminUser.id,
        isNewTeam,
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

/**
 * Find existing team with same company name and tenant type
 */
async function findExistingTeam(companyName: string, tenantType: 'PPE' | 'Farm') {
  return await prisma.team.findFirst({
    where: {
      name: companyName,
      TenantType: {
        name: tenantType
      }
    },
    include: {
      TenantType: true,
      theme: true
    }
  });
}

/**
 * Add admin user if different from existing ones
 */
async function addAdminUserIfDifferent(team: any, teamRoleId: string, config: SeedingConfig) {
  const { createEmail, hashPassword } = await import('../../../dynamicSeeding/utils/helpers');
  const adminConfig = config.ADMIN_USER || {
    firstName: 'Admin',
    lastName: 'User',
    password: '1234567890'
  };
  
  const email = adminConfig.email || createEmail(adminConfig.firstName, team.domain);
  
  // Check if user with this email already exists in the team
  const existingUser = await prisma.user.findFirst({
    where: {
      email,
      TeamMember: {
        some: {
          teamId: team.id
        }
      }
    }
  });
  
  if (existingUser) {
    console.log(`Admin user with email ${email} already exists in team`);
    return existingUser;
  }
  
  // Check if user with same name exists in the team
  const existingUserByName = await prisma.user.findFirst({
    where: {
      firstName: adminConfig.firstName,
      lastName: adminConfig.lastName,
      TeamMember: {
        some: {
          teamId: team.id
        }
      }
    }
  });
  
  if (existingUserByName) {
    console.log(`Admin user with name ${adminConfig.firstName} ${adminConfig.lastName} already exists in team`);
    return existingUserByName;
  }
  
  // Create new admin user
  console.log(`Creating additional admin user for team ${team.id}...`);
  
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
          teamId: team.id,
          role: 'ADMIN',
          teamRoleId,
        },
      },
    },
  });
  
  console.log(`Created additional admin user: ${user.name} (${user.email})`);
  return user;
}

/**
 * Override global config values with API provided values
 */
async function overrideGlobalConfig(config: SeedingConfig) {
  // Import all config modules
  const configModule = await import('../../../dynamicSeeding/config');
  
  // Override DATA_VOLUME completely if provided
  if (config.DATA_VOLUME) {
    // Override each property individually to preserve defaults for missing values
    Object.assign(configModule.DATA_VOLUME, {
      locations: config.DATA_VOLUME.locations ?? configModule.DATA_VOLUME.locations,
      zonesPerLocation: config.DATA_VOLUME.zonesPerLocation ?? configModule.DATA_VOLUME.zonesPerLocation,
      devicesPerZone: config.DATA_VOLUME.devicesPerZone ?? configModule.DATA_VOLUME.devicesPerZone,
      workersCount: config.DATA_VOLUME.workersCount ?? configModule.DATA_VOLUME.workersCount,
      livestockCount: config.DATA_VOLUME.livestockCount ?? configModule.DATA_VOLUME.livestockCount,
      ppeItemsCount: config.DATA_VOLUME.ppeItemsCount ?? configModule.DATA_VOLUME.ppeItemsCount,
      animalCount: config.DATA_VOLUME.animalCount ?? configModule.DATA_VOLUME.animalCount,
      pastureCount: config.DATA_VOLUME.pastureCount ?? configModule.DATA_VOLUME.pastureCount,
      herdCount: config.DATA_VOLUME.herdCount ?? configModule.DATA_VOLUME.herdCount,
    });
    console.log('Overridden DATA_VOLUME with API values:', configModule.DATA_VOLUME);
  }
  
  // Override other configurations
  if (config.TIME_RANGE) {
    Object.assign(configModule.TIME_RANGE, config.TIME_RANGE);
  }
  
  if (config.RANDOMIZATION) {
    Object.assign(configModule.RANDOMIZATION, config.RANDOMIZATION);
  }
  
  if (config.FILTER_DEVICES) {
    Object.assign(configModule.FILTER_DEVICES, config.FILTER_DEVICES);
  }
  
  if (config.HERD_MANAGEMENT) {
    Object.assign(configModule.HERD_MANAGEMENT, config.HERD_MANAGEMENT);
  }
  
  if (config.LIVESTOCK_DETECTION) {
    Object.assign(configModule.LIVESTOCK_DETECTION, config.LIVESTOCK_DETECTION);
  }
  
  if (config.DATABASE_OPTIONS) {
    Object.assign(configModule.DATABASE_OPTIONS, config.DATABASE_OPTIONS);
  }
  
  console.log('Global configuration overridden with API values');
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

async function seedPPETenantWithConfig(team: any, cfg: SeederConfig) {
  console.log('Seeding PPE tenant...');
  
  // Create PPE items and associate with team
  await createPPEItems();
  const activeItems = await associatePPEItemsWithTeam(team.id, cfg); // pass cfg
  
  // Create locations (uses overridden DATA_VOLUME.locations)
  const locations = await createLocations(team.id, 'PPE', cfg);      // pass cfg
  
  // Create zones and devices (uses overridden DATA_VOLUME)
  const { zones, devices } = await createZonesAndDevices(locations, 'PPE', cfg); // pass cfg
  
  // Create filter devices (respects overridden FILTER_DEVICES.create)
  const filterDevices = await createFilterDevices(team.id, cfg);     // pass cfg
  
  // Generate compliance data (uses overridden TIME_RANGE and RANDOMIZATION)
  await generateComplianceData(team.id, cfg);                        // pass cfg
  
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

async function seedFarmTenantWithConfig(team: any, cfg: SeederConfig) {
  console.log('Seeding Farm tenant...');
  
  // Create livestock items and associate with team
  await createLivestockItems();
  const activeItems = await associateLivestockWithTeam(team.id, cfg); // pass cfg
  
  // Create locations (uses overridden DATA_VOLUME.locations)
  const locations = await createLocations(team.id, 'Farm', cfg);      // pass cfg
  
  // Create zones and devices (uses overridden DATA_VOLUME)
  const { zones, devices } = await createZonesAndDevices(locations, 'Farm', cfg); // pass cfg
  
  // Create filter devices (respects overridden FILTER_DEVICES.create)
  const filterDevices = await createFilterDevices(team.id, cfg);      // pass cfg
  
  // Create animal counts for locations
  const animals = await createAnimalCounts(locations, activeItems);
  
  // Generate livestock detection data (respects overridden LIVESTOCK_DETECTION)
  const livestockDetections = await generateLivestockDetectionData(team.id, cfg); // pass cfg
  
  // Seed herd management data (respects overridden HERD_MANAGEMENT)
  const herdManagementData = await seedHerdManagementData(team.id, cfg);          // pass cfg
  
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
