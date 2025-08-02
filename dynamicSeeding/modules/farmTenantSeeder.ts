/**
 * Farm Tenant seeding module
 */
import { DATABASE_OPTIONS, TENANT_TYPE, HERD_MANAGEMENT, LIVESTOCK_DETECTION, FINANCIAL_DATA } from '../config';
import { cleanDatabase } from '../utils/helpers';
import { createTeam, createAdminRole } from './team';
import { createAdminUser } from './users';
import { createLocations } from './locations';
import { createZonesAndDevices } from './devices';
import {
  createLivestockItems,
  associateLivestockWithTeam,
  createAnimalCounts,
} from './livestock';
import { createFilterDevices } from './filters';
import { generateLivestockDetectionData } from './livestockDetections';
import { seedHerdManagementData } from './herdManagement';
import { seedLicenseData } from './licenses';
import { seedAnimalEvents, seedBatchEvents } from './events';
import { seedFinancialData } from './financial';

/**
 * Seed a Farm tenant with all related data
 */
export async function seedFarmTenant() {
  console.log('Starting Farm tenant seeding...');

  try {
    if (DATABASE_OPTIONS.cleanBeforeSeeding) {
      await cleanDatabase();
    }

    // Step 2: Create team with Farm tenant type
    const team = await createTeam('Farm');

    // Step 3: Create admin role and user
    const adminRole = await createAdminRole(team.id);
    const adminUser = await createAdminUser(
      team.id,
      team.domain || 'example.com',
      adminRole.id
    );

    // Step 4: Create livestock items and associate with team
    await createLivestockItems();
    const activeItems = await associateLivestockWithTeam(team.id);

    // Step 5: Create locations
    const locations = await createLocations(team.id, 'Farm');

    // Step 6: Create zones and devices
    const { zones, devices } = await createZonesAndDevices(locations, 'Farm');

    // Step 7: Create filter devices
    const filterDevices = await createFilterDevices(team.id);

    // Step 8: Create animal counts for locations
    const animals = await createAnimalCounts(locations, activeItems);

    // Step 9: Generate livestock detection data (respects LIVESTOCK_DETECTION.enabled)
    const livestockDetections = await generateLivestockDetectionData(team.id);

    // Step 10: Seed herd management data (respects HERD_MANAGEMENT.enabled)
    const herdManagementData = await seedHerdManagementData(team.id);

    // Step 11: Seed animal and batch events if herd management is enabled
    // (This is now handled inside seedHerdManagementData based on HERD_MANAGEMENT.animalEvents.enabled)


    // Step 12: Seed financial data
    const financialData = await seedFinancialData(team.id);

    // Step 13: Seed license data
    const licenseData = await seedLicenseData(team.id, 'Farm');

    console.log('Farm tenant seeded successfully!');
    
    // Log which features were enabled/disabled based on config
    console.log('Configuration summary:');
    console.log(`- Herd Management: ${HERD_MANAGEMENT.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`- Livestock Detection: ${LIVESTOCK_DETECTION.enabled ? 'Enabled' : 'Disabled'}`);
    console.log(`- Financial Data: ${FINANCIAL_DATA.enabled ? 'Enabled' : 'Disabled'}`);
    if (FINANCIAL_DATA.enabled) {
      console.log(`  - Balance Sheet: ${FINANCIAL_DATA.balanceSheet.enabled ? 'Enabled' : 'Disabled'}`);
      console.log(`  - Asset Valuation: ${FINANCIAL_DATA.assetValuation.enabled ? 'Enabled' : 'Disabled'}`);
    }
    
    return {
      team,
      adminUser,
      locations,
      zones,
      devices,
      filterDevices,
      activeItems,
      animals,
      livestockDetections: LIVESTOCK_DETECTION.enabled ? livestockDetections : 'Disabled in config',
      herdManagementData: HERD_MANAGEMENT.enabled ? herdManagementData : 'Disabled in config',
      financialData: FINANCIAL_DATA.enabled ? financialData : 'Disabled in config',
      licenseData,
    };
  } catch (error) {
    console.error('Error seeding Farm tenant:', error);
    throw error;
  }
}