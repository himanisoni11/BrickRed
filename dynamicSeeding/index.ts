/**
 * Main entry point for dynamic seeding
 */
import { ensureTenantTypes } from './modules/tenantType';
import { seedPPETenant } from './modules/ppeTenantSeeder';
import { seedFarmTenant } from './modules/farmTenantSeeder';
import { prisma } from './utils/helpers';
import { TENANT_TYPE, COMPANY_NAME, DATA_VOLUME, TIME_RANGE, RANDOMIZATION, FILTER_DEVICES, HERD_MANAGEMENT, LIVESTOCK_DETECTION } from './config';

/**
 * Narrow config type for modules
 */
type SeederConfig = {
  DATA_VOLUME: typeof DATA_VOLUME;
  TIME_RANGE: typeof TIME_RANGE;
  RANDOMIZATION: typeof RANDOMIZATION;
  FILTER_DEVICES: typeof FILTER_DEVICES;
  HERD_MANAGEMENT: typeof HERD_MANAGEMENT;
  LIVESTOCK_DETECTION: typeof LIVESTOCK_DETECTION;
};

/**
 * Main function to run the dynamic seeder
 */
async function main() {
  try {
    console.log('Starting dynamic seeding process...');
    console.log(`Tenant type: ${TENANT_TYPE}`);
    console.log(`Company: ${COMPANY_NAME}`);
    
    // Ensure tenant types exist
    await ensureTenantTypes();
    
    // Build cfg from config.ts for CLI usage
    const cfg: SeederConfig = {
      DATA_VOLUME,
      TIME_RANGE,
      RANDOMIZATION,
      FILTER_DEVICES,
      HERD_MANAGEMENT,
      LIVESTOCK_DETECTION,
    };

    // Check if team with same company name and tenant type exists
    const existingTeam = await findExistingTeam(COMPANY_NAME, TENANT_TYPE);
    
    let result;
    
    if (existingTeam) {
      console.log(`Found existing team: ${existingTeam.name} (${existingTeam.id})`);
      console.log('Re-seeding with current configuration...');
      
      // Re-seed with current configuration
      if (TENANT_TYPE === 'PPE') {
        result = await seedPPETenantForExisting(existingTeam, cfg); // pass cfg
      } else if (TENANT_TYPE === 'Farm') {
        result = await seedFarmTenantForExisting(existingTeam, cfg); // pass cfg
      }
    } else {
      // Seed based on tenant type (create new)
      if (TENANT_TYPE === 'PPE') {
        result = await seedPPETenant(); // optional: create seedPPETenant(cfg) overload later
      } else if (TENANT_TYPE === 'Farm') {
        result = await seedFarmTenant(); // optional: create seedFarmTenant(cfg) overload later
      } else {
        throw new Error(`Invalid tenant type: ${TENANT_TYPE}. Must be 'PPE' or 'Farm'.`);
      }
    }
    
    console.log('Dynamic seeding completed successfully!');
    
    // Return structured result for API consumption
    return {
      success: true,
      tenantType: TENANT_TYPE,
      companyName: COMPANY_NAME,
      isExistingTeam: !!existingTeam,
      result,
      completedAt: new Date().toISOString()
    };
    
  } catch (error) {
    console.error('Error during dynamic seeding:', error);
    
    // For API usage, we want to throw the error to be caught by the API handler
    // For CLI usage, we exit the process
    if (require.main === module) {
      process.exit(1);
    } else {
      throw error;
    }
  } finally {
    // Only disconnect if running as CLI
    if (require.main === module) {
      await prisma.$disconnect();
    }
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
 * Seed PPE tenant for existing team (re-seed with new data)
 */
async function seedPPETenantForExisting(existingTeam: any, cfg: SeederConfig) {
  console.log('Re-seeding PPE tenant with updated configuration...');
  
  // Import the seeding modules
  const { createPPEItems, associatePPEItemsWithTeam } = await import('./modules/ppeItems');
  const { createLocations } = await import('./modules/locations');
  const { createZonesAndDevices } = await import('./modules/devices');
  const { createFilterDevices } = await import('./modules/filters');
  const { generateComplianceData } = await import('./modules/complianceData');
  const { seedLicenseData } = await import('./modules/licenses');
  
  // Clean existing licenses before re-seeding
  console.log('Cleaning existing licenses for team...');
  await prisma.purchasedLicense.deleteMany({ where: { teamId: existingTeam.id } });
  await prisma.license.deleteMany({ where: { teamId: existingTeam.id } });
  console.log('Existing licenses cleaned');
  
  // Re-seed data with current configuration
  await createPPEItems();
  const activeItems = await associatePPEItemsWithTeam(existingTeam.id, cfg);
  
  // Create additional locations if DATA_VOLUME increased
  const existingLocations = await prisma.location.findMany({
    where: { teamId: existingTeam.id }
  });
  
  const locations = await createLocations(existingTeam.id, 'PPE', cfg);
  const allLocations = [...existingLocations, ...locations];
  
  const { zones, devices } = await createZonesAndDevices(locations, 'PPE', cfg);
  const filterDevices = await createFilterDevices(existingTeam.id, cfg);
  await generateComplianceData(existingTeam.id, cfg);
  const licenseData = await seedLicenseData(existingTeam.id, 'PPE');
  
  return {
    team: existingTeam,
    locations: allLocations,
    newLocations: locations,
    zones,
    devices,
    filterDevices,
    activeItems,
    licenseData,
  };
}

/**
 * Seed Farm tenant for existing team (re-seed with new data)
 */
async function seedFarmTenantForExisting(existingTeam: any, cfg: SeederConfig) {
  console.log('Re-seeding Farm tenant with updated configuration...');
  
  // Import the seeding modules
  const { createLivestockItems, associateLivestockWithTeam, createAnimalCounts } = await import('./modules/livestock');
  const { createLocations } = await import('./modules/locations');
  const { createZonesAndDevices } = await import('./modules/devices');
  const { createFilterDevices } = await import('./modules/filters');
  const { generateLivestockDetectionData } = await import('./modules/livestockDetections');
  const { seedHerdManagementData } = await import('./modules/herdManagement');
  const { seedLicenseData } = await import('./modules/licenses');
  
  // Clean existing licenses before re-seeding
  console.log('Cleaning existing licenses for team...');
  await prisma.purchasedLicense.deleteMany({ where: { teamId: existingTeam.id } });
  await prisma.license.deleteMany({ where: { teamId: existingTeam.id } });
  console.log('Existing licenses cleaned');
  
  // Re-seed data with current configuration
  await createLivestockItems();
  const activeItems = await associateLivestockWithTeam(existingTeam.id, cfg);
  
  // Create additional locations if DATA_VOLUME increased
  const existingLocations = await prisma.location.findMany({
    where: { teamId: existingTeam.id }
  });
  
  const locations = await createLocations(existingTeam.id, 'Farm', cfg);
  const allLocations = [...existingLocations, ...locations];
  
  const { zones, devices } = await createZonesAndDevices(locations, 'Farm', cfg);
  const filterDevices = await createFilterDevices(existingTeam.id, cfg);
  const animals = await createAnimalCounts(allLocations, activeItems);
  const livestockDetections = await generateLivestockDetectionData(existingTeam.id, cfg);
  const herdManagementData = await seedHerdManagementData(existingTeam.id, cfg);
  const licenseData = await seedLicenseData(existingTeam.id, 'Farm');
  
  return {
    team: existingTeam,
    locations: allLocations,
    newLocations: locations,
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

// Run main function if this file is executed directly
if (require.main === module) {
  main();
}

export default main;
