/**
 * Compliance data module for PPE tenant
 */
import { PPECompliance } from '@prisma/client';
import { prisma, getDateDaysAgo, distributeTimestampsThroughoutDay } from '../utils/helpers';
import { generateWorkerIds, getRandomEntriesPerDay } from '../utils/randomData';

/**
 * Seeder configuration type
 */
type SeederConfig = {
  DATA_VOLUME?: { workersCount?: number };
  TIME_RANGE?: { daysOfData?: number; entriesPerDay?: { min?: number; max?: number } };
  RANDOMIZATION?: { complianceViolationChance?: number };
};

/**
 * Generate compliance data for a PPE team
 */
export async function generateComplianceData(teamId: string, cfg?: SeederConfig) {
  console.log(`Generating compliance data for team ${teamId}...`);
  
  // Get filter devices for this team
  const filterDevices = await prisma.filterDevice.findMany({
    where: {
      device: {
        zone: {
          location: {
            teamId,
          },
        },
      },
    },
  });
  
  console.log(`Found ${filterDevices.length} filter devices for compliance data`);
  
  if (filterDevices.length === 0) {
    console.log('No filter devices found, skipping compliance data generation');
    return [];
  }
  
  // Get team PPE items
  const teamPPEItems = await prisma.teamPPEItem.findMany({
    where: {
      teamId,
      active: true,
    },
    include: {
      ppeItem: true,
    },
  });
  
  console.log(`Found ${teamPPEItems.length} active PPE items for team`);
  
  if (teamPPEItems.length === 0) {
    console.log('No active PPE items found, skipping compliance data generation');
    return [];
  }
  
  // Extract PPE item names
  const ppeItemNames = teamPPEItems.map(i => i.ppeItem.name);
  const workersCount = cfg?.DATA_VOLUME?.workersCount ?? 100; // Default to 100 if not specified
  const workerIds = Array.from({ length: Math.max(1, workersCount) }, (_, i) => `W-${String(i + 1).padStart(4, '0')}`);

  const daysOfData = cfg?.TIME_RANGE?.daysOfData ?? 30; // Default to 30 days if not specified
  const minPerDay = cfg?.TIME_RANGE?.entriesPerDay?.min ?? 5; // Default min 5 entries per day
  const maxPerDay = cfg?.TIME_RANGE?.entriesPerDay?.max ?? 10; // Default max 10 entries per day
  const violationChance = cfg?.RANDOMIZATION?.complianceViolationChance ?? 0.1; // Default 10% violation chance

  // Generate compliance data for each day
  const complianceRecords = [] as PPECompliance[];
  
  for (let day = 0; day < daysOfData; day++) {
    const date = getDateDaysAgo(daysOfData - 1 - day);
    
    // Random number of entries for this day
    const entriesForDay = Math.floor(Math.random() * (maxPerDay - minPerDay + 1)) + minPerDay;
    
    // Distribute timestamps throughout the day
    const timestamps = distributeTimestampsThroughoutDay(date, entriesForDay);
    
    for (let i = 0; i < entriesForDay; i++) {
      // Random filter device and worker
      const filterDevice = filterDevices[Math.floor(Math.random() * filterDevices.length)];
      const workerId = workerIds[Math.floor(Math.random() * workerIds.length)];
      
      // Build compliances using per-request chance
      const compliances: Record<string, string> = {};
      ppeItemNames.forEach(name => {
        const key = `${name.replace(/\s+/g, '')}Compliance`;
        // Yes means compliant; inverse of violationChance
        compliances[key] = Math.random() > violationChance ? 'Yes' : 'No';
      });

      // Create compliance record
      const record = await prisma.pPECompliance.create({
        data: {
          workerId,
          filterId: filterDevice.filterId,
          timestamp: timestamps[i],
          compliances,
        },
      });
      
      complianceRecords.push(record);
    }
    
    console.log(`Created ${entriesForDay} compliance records for ${date.toDateString()}`);
  }
  
  console.log(`Generated ${complianceRecords.length} total compliance records`);
  return complianceRecords;
}
