/**
 * Herd Management module for dynamic seeding
 */
import { 
  AnimalHM, 
  AnimalStatus, 
  Breed, 
  BreedingRecord, 
  BreedingType, 
  CalvingEase, 
  HealthRecord, 
  HealthRecordType, 
  Herd, 
  Medication, 
  Pasture, 
  PregnancyStatus, 
  Sex, 
  WeightRecord 
} from '@prisma/client';
import { prisma } from '../utils/helpers';
import { DATA_VOLUME, HERD_MANAGEMENT, RANDOMIZATION } from '../config';

// Move SeederConfig type definition to the top
type SeederConfig = {
  DATA_VOLUME?: {
    pastureCount?: number;
    herdCount?: number;
    animalCount?: number;
  };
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
    animalEvents?: {
      enabled?: boolean;
      eventsPerDay?: { min?: number; max?: number };
    };
  };
  RANDOMIZATION?: {
    healthRecordsPerAnimal?: { min?: number; max?: number };
    weightRecordsPerAnimal?: { min?: number; max?: number };
    breedingSuccessRate?: number;
  };
  TIME_RANGE?: { daysOfData?: number };
};

// Common cattle breeds
const CATTLE_BREEDS = [
  { name: 'Angus', description: 'Black coat, known for high-quality beef' },
  { name: 'Hereford', description: 'Red with white face, excellent for beef production' },
  { name: 'Holstein', description: 'Black and white, primarily raised for dairy' },
  { name: 'Jersey', description: 'Brown coat, dairy breed with high butterfat milk' },
  { name: 'Simmental', description: 'Red and white, dual-purpose for both beef and dairy' },
  { name: 'Charolais', description: 'White or cream colored, raised for beef' },
  { name: 'Brahman', description: 'Gray coat, heat and insect resistant' },
  { name: 'Limousin', description: 'Golden-red coat, beef cattle' }
];

// Common pasture names
const PASTURE_NAMES = [
  { name: 'North Field', location: 'North side of property', sizeAcres: 25.5 },
  { name: 'South Meadow', location: 'Southern boundary by the creek', sizeAcres: 18.3 },
  { name: 'East Pasture', location: 'Eastern section near the road', sizeAcres: 30.0 },
  { name: 'West Range', location: 'Western hills', sizeAcres: 45.7 },
  { name: 'Barn Lot', location: 'Adjacent to main barn', sizeAcres: 5.2 },
  { name: 'Creek Bottom', location: 'Along the creek', sizeAcres: 12.8 },
  { name: 'Hill Pasture', location: 'Elevated section with shade trees', sizeAcres: 22.4 },
  { name: 'Alfalfa Field', location: 'Former crop field converted to pasture', sizeAcres: 15.6 }
];

// Common herd names
const HERD_NAMES = [
  { name: 'Main Breeding Herd', description: 'Primary cow-calf operation' },
  { name: 'Replacement Heifers', description: 'Young females selected to join breeding herd' },
  { name: 'Bulls', description: 'Breeding bulls' },
  { name: 'Stocker Calves', description: 'Weaned calves being raised for sale' },
  { name: 'Dairy Herd', description: 'Milking cows' },
  { name: 'Show Cattle', description: 'Animals prepared for exhibition' }
];

// Common medications
const COMMON_MEDICATIONS = [
  {
    name: 'Ivermectin',
    type: 'Parasiticide',
    dosageForm: 'Injectable',
    dosageInstructions: '1ml per 110lbs body weight, subcutaneous injection',
    withdrawalPeriod: '35 days meat, 5 days milk',
    supplier: 'MSD Animal Health',
    inventory: 15,
    notes: 'Effective against internal and external parasites'
  },
  {
    name: 'Ceftiofur',
    type: 'Antibiotic',
    dosageForm: 'Injectable',
    dosageInstructions: '1.1-2.2ml per 100lbs body weight daily for 3-5 days',
    withdrawalPeriod: '4 days meat, 0 days milk',
    supplier: 'Zoetis',
    inventory: 8,
    notes: 'For treatment of respiratory disease'
  },
  {
    name: 'Triangle 5',
    type: 'Vaccine',
    dosageForm: 'Injectable',
    dosageInstructions: '2ml, intramuscular injection',
    withdrawalPeriod: '21 days meat',
    supplier: 'Boehringer Ingelheim',
    inventory: 50,
    notes: '5-way vaccination for BVD, IBR, PI3, BRSV, and Leptospirosis'
  },
  {
    name: 'Pinkeye Shield',
    type: 'Vaccine',
    dosageForm: 'Injectable',
    dosageInstructions: '2ml, subcutaneous injection',
    withdrawalPeriod: '60 days meat',
    supplier: 'Elanco',
    inventory: 25,
    notes: 'Prevention of infectious bovine keratoconjunctivitis'
  },
  {
    name: 'Draxxin',
    type: 'Antibiotic',
    dosageForm: 'Injectable',
    dosageInstructions: '1.1ml per 100lbs, subcutaneous injection',
    withdrawalPeriod: '18 days meat, not for dairy',
    supplier: 'Zoetis',
    inventory: 5,
    notes: 'Single-dose treatment for BRD'
  }
];

/**
 * Create breeds if they don't exist
 */
export async function createBreeds(): Promise<Breed[]> {
  console.log('Creating cattle breeds...');
  
  const breeds = [] as Breed[];
  
  for (const breedData of CATTLE_BREEDS) {
    // Check if breed exists
    const existingBreed = await prisma.breed.findFirst({
      where: {
        name: breedData.name,
      },
    });
    
    if (existingBreed) {
      breeds.push(existingBreed);
      console.log(`Breed ${breedData.name} already exists`);
    } else {
      // Create new breed
      const newBreed = await prisma.breed.create({
        data: breedData,
      });
      
      breeds.push(newBreed);
      console.log(`Created breed: ${newBreed.name}`);
    }
  }
  
  return breeds;
}

/**
 * Create pastures for cattle
 * Accepts zones array and assigns each pasture to a random zone.
 */
export async function createPastures(teamId: string, zones: any[], cfg?: SeederConfig): Promise<Pasture[]> {
  console.log('Creating pastures...');

  const pastures = [] as Pasture[];
  const pastureCount = Math.min((cfg?.DATA_VOLUME?.pastureCount ?? DATA_VOLUME.pastureCount), PASTURE_NAMES.length);
  
  // Use only the number of pastures specified in config
  for (let i = 0; i < pastureCount; i++) {
    const pastureData = PASTURE_NAMES[i];
    // Pick a random zone for this pasture
    const randomZone = zones[Math.floor(Math.random() * zones.length)];

    // Check if pasture exists
    const existingPasture = await prisma.pasture.findFirst({
      where: {
        name: pastureData.name,
      },
    });

    if (existingPasture) {
      pastures.push(existingPasture);
      console.log(`Pasture ${pastureData.name} already exists`);
    } else {
      // Create new pasture, do NOT dynamically assign location field
      const newPasture = await prisma.pasture.create({
        data: {
          name: pastureData.name,
          sizeAcres: pastureData.sizeAcres,
          teamId,
          zoneId: randomZone?.id,
        },
      });

      pastures.push(newPasture);
      console.log(`Created pasture: ${newPasture.name} (zone: ${randomZone?.name})`);
    }
  }

  return pastures;
}

/**
 * Create herds for a team
 */
export async function createHerds(teamId: string, cfg?: SeederConfig): Promise<Herd[]> {
  console.log(`Creating herds for team ${teamId}...`);
  
  const herds = [] as Herd[];
  const herdCount = Math.min((cfg?.DATA_VOLUME?.herdCount ?? DATA_VOLUME.herdCount), HERD_NAMES.length);
  
  // Use only the number of herds specified in config
  for (let i = 0; i < herdCount; i++) {
    const herdData = HERD_NAMES[i];
    // Create new herd
    const newHerd = await prisma.herd.create({
      data: {
        ...herdData,
        teamId,
      },
    });
    
    herds.push(newHerd);
    console.log(`Created herd: ${newHerd.name}`);
  }
  
  return herds;
}

/**
 * Create medications for a team
 */
export async function createMedications(teamId: string): Promise<Medication[]> {
  console.log(`Creating medications for team ${teamId}...`);
  
  const medications = [] as Medication[];
  
  for (const medData of COMMON_MEDICATIONS) {
    // Create medication with purchase and expiration dates
    const purchaseDate = new Date();
    purchaseDate.setDate(purchaseDate.getDate() - Math.floor(Math.random() * 90)); // 0-90 days ago
    
    const expirationDate = new Date();
    expirationDate.setFullYear(expirationDate.getFullYear() + 1); // 1 year expiration
    
    const newMedication = await prisma.medication.create({
      data: {
        ...medData,
        teamId,
        purchaseDate,
        expirationDate,
      },
    });
    
    medications.push(newMedication);
    console.log(`Created medication: ${newMedication.name}`);
  }
  
  return medications;
}

/**
 * Generate a unique tag number
 */
function generateTagNumber(index: number): string {
  // Format: Letter + 4 digit number (e.g., A0001, B0002)
  const letter = String.fromCharCode(65 + Math.floor(index / 10000)); // A, B, C, etc.
  const number = (index % 10000 + 1).toString().padStart(4, '0');
  return `${letter}${number}`;
}

/**
 * Generate random date in the past
 * @param maxDaysAgo Maximum days in the past
 */
function randomPastDate(maxDaysAgo: number): Date {
  const date = new Date();
  date.setDate(date.getDate() - Math.floor(Math.random() * maxDaysAgo));
  return date;
}

// --- Add helper for herd classification ---
function assignHerdClassification(herds: Herd[]): Record<string, 'CALF' | 'STOCKER' | null> {
  // Randomly assign herd types
  const herdClassMap: Record<string, 'CALF' | 'STOCKER' | null> = {};
  const herdIds = herds.map(h => h.id);
  const shuffled = [...herdIds].sort(() => Math.random() - 0.5);

  // Assign 1/3 as CALF, 1/3 as STOCKER, rest as null
  const calfCount = Math.floor(herdIds.length / 3);
  const stockerCount = Math.floor(herdIds.length / 3);

  shuffled.forEach((id, idx) => {
    if (idx < calfCount) herdClassMap[id] = 'CALF';
    else if (idx < calfCount + stockerCount) herdClassMap[id] = 'STOCKER';
    else herdClassMap[id] = null;
  });

  return herdClassMap;
}

/**
 * Create animals for a team
 */
export async function createAnimals(
  teamId: string, 
  breeds: Breed[], 
  pastures: Pasture[], 
  herds: Herd[],
  cfg?: SeederConfig
): Promise<AnimalHM[]> {
  console.log(`Creating animals for team ${teamId}...`);
  
  const animals = [] as AnimalHM[];
  const animalCount = cfg?.DATA_VOLUME?.animalCount ?? DATA_VOLUME.animalCount;

  // Use cfg.HERD_MANAGEMENT.ageRangeForCattle when present with proper defaults
  const bullsAge = {
    min: cfg?.HERD_MANAGEMENT?.ageRangeForCattle?.bulls?.min ?? HERD_MANAGEMENT.ageRangeForCattle.bulls.min,
    max: cfg?.HERD_MANAGEMENT?.ageRangeForCattle?.bulls?.max ?? HERD_MANAGEMENT.ageRangeForCattle.bulls.max
  };
  const cowsAge = {
    min: cfg?.HERD_MANAGEMENT?.ageRangeForCattle?.cows?.min ?? HERD_MANAGEMENT.ageRangeForCattle.cows.min,
    max: cfg?.HERD_MANAGEMENT?.ageRangeForCattle?.cows?.max ?? HERD_MANAGEMENT.ageRangeForCattle.cows.max
  };
  const calvesMax = {
    max: cfg?.HERD_MANAGEMENT?.ageRangeForCattle?.calves?.max ?? HERD_MANAGEMENT.ageRangeForCattle.calves.max
  };

  // Assign herd classifications
  const herdClassMap = assignHerdClassification(herds);

  // First create some mature bulls and cows that will be parents
  const matureBulls = [] as AnimalHM[];
  const matureCows = [] as AnimalHM[];
  
  // Create bulls (10% of total)
  for (let i = 0; i < Math.ceil(animalCount * 0.1); i++) {
    const breedId = breeds[Math.floor(Math.random() * breeds.length)].id;
    const pastureId = pastures[Math.floor(Math.random() * pastures.length)].id;
    const herdId = herds.find(h => h.name === 'Bulls')?.id || herds[0].id;
    
    // Bull is min-max years old based on config
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - bullsAge.min - Math.floor(Math.random() * (bullsAge.max - bullsAge.min)));
    
    // Randomize classification for bulls (usually null or STOCKER)
    let classification: any = null;
    if (herdClassMap[herdId] === 'STOCKER') classification = 'STOCKER';
    else if (Math.random() < 0.2) classification = 'OTHER';

    const bull = await prisma.animalHM.create({
      data: {
        tagNumber: generateTagNumber(i),
        name: `Bull ${i + 1}`,
        sex: Sex.Male,
        dateOfBirth: dob,
        status: AnimalStatus.Active,
        birthWeight: 85 + Math.random() * 15,
        weaningWeight: 550 + Math.random() * 100,
        yearlingWeight: 1000 + Math.random() * 200,
        currentWeight: 1800 + Math.random() * 400,
        breedId,
        currentPastureId: pastureId,
        teamId,
        herdId,
        acquisitionDate: randomPastDate(500),
        acquisitionCost: 2500 + Math.random() * 2500,
        classification,
      }
    });
    
    matureBulls.push(bull);
    animals.push(bull);
    console.log(`Created bull: ${bull.tagNumber}`);
  }
  
  // Create cows (30% of total)
  for (let i = 0; i < Math.ceil(animalCount * 0.3); i++) {
    const breedId = breeds[Math.floor(Math.random() * breeds.length)].id;
    const pastureId = pastures[Math.floor(Math.random() * pastures.length)].id;
    const herdId = herds.find(h => h.name === 'Main Breeding Herd')?.id || herds[0].id;
    
    // Cow is min-max years old based on config
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - cowsAge.min - Math.floor(Math.random() * (cowsAge.max - cowsAge.min)));
    
    // Randomize classification for cows (usually null or CALF)
    let classification: any = null;
    if (herdClassMap[herdId] === 'CALF') classification = 'CALF';
    else if (Math.random() < 0.2) classification = 'OTHER';

    const cow = await prisma.animalHM.create({
      data: {
        tagNumber: generateTagNumber(i + matureBulls.length),
        name: `Cow ${i + 1}`,
        sex: Sex.Female,
        dateOfBirth: dob,
        status: AnimalStatus.Active,
        birthWeight: 75 + Math.random() * 15,
        weaningWeight: 500 + Math.random() * 80,
        yearlingWeight: 800 + Math.random() * 150,
        currentWeight: 1200 + Math.random() * 300,
        breedId,
        currentPastureId: pastureId,
        teamId,
        herdId,
        acquisitionDate: randomPastDate(500),
        acquisitionCost: 1800 + Math.random() * 1200,
        classification,
      }
    });
    
    matureCows.push(cow);
    animals.push(cow);
    console.log(`Created cow: ${cow.tagNumber}`);
  }
  
  // Create calves (rest of animals)
  const remainingCount = animalCount - matureBulls.length - matureCows.length;
  for (let i = 0; i < remainingCount; i++) {
    // Randomly select dam and sire
    const dam = matureCows[Math.floor(Math.random() * matureCows.length)];
    const sire = matureBulls[Math.floor(Math.random() * matureBulls.length)];
    
    // Calf is 0-maxAge years old based on config
    const dob = new Date();
    dob.setDate(dob.getDate() - Math.floor(Math.random() * calvesMax.max * 365));
    
    // Assign to appropriate herd based on age and sex
    let herdId;
    const sex = Math.random() > 0.5 ? Sex.Male : Sex.Female;

    if (sex === Sex.Female) {
      herdId = herds.find(h => h.name === 'Replacement Heifers')?.id || herds[0].id;
    } else {
      herdId = herds.find(h => h.name === 'Stocker Calves')?.id || herds[0].id;
    }
    
    const pastureId = pastures[Math.floor(Math.random() * pastures.length)].id;
    
    // Assign classification based on herd type or random
    let classification: any = null;
    if (herdClassMap[herdId] === 'CALF') classification = 'CALF';
    else if (herdClassMap[herdId] === 'STOCKER') classification = 'STOCKER';
    else {
      // Randomly assign CALF, STOCKER, FEEDER, OTHER, or null
      const options = [null, 'CALF', 'STOCKER', 'FEEDER', 'OTHER'];
      classification = options[Math.floor(Math.random() * options.length)];
    }

    const calf = await prisma.animalHM.create({
      data: {
        tagNumber: generateTagNumber(i + matureBulls.length + matureCows.length),
        name: `Calf ${i + 1}`,
        sex,
        dateOfBirth: dob,
        status: AnimalStatus.Active,
        birthWeight: 65 + Math.random() * 20,
        weaningWeight: dob.getTime() > Date.now() - (7 * 30 * 24 * 60 * 60 * 1000) ? null : 450 + Math.random() * 100,
        currentWeight: 100 + (Date.now() - dob.getTime()) / (24 * 60 * 60 * 1000) * 2.5,
        breedId: sire.breedId, // Inherit breed from sire
        currentPastureId: pastureId,
        damId: dam.id,
        sireId: sire.id,
        teamId,
        herdId,
        classification,
      }
    });
    
    animals.push(calf);
    console.log(`Created calf: ${calf.tagNumber}`);
  }
  
  return animals;
}

/**
 * Create breeding records for cows
 */
export async function createBreedingRecords(
  animals: AnimalHM[], 
  recentCalves: AnimalHM[]
): Promise<BreedingRecord[]> {
  console.log('Creating breeding records...');
  
  const breedingRecords = [] as BreedingRecord[];
  
  // Get mature cows and bulls
  const matureCows = animals.filter(a => a.sex === Sex.Female && a.dateOfBirth < new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000));
  const matureBulls = animals.filter(a => a.sex === Sex.Male && a.dateOfBirth < new Date(Date.now() - 1.5 * 365 * 24 * 60 * 60 * 1000));
  
  if (matureCows.length === 0 || matureBulls.length === 0) {
    console.log('Not enough mature animals for breeding records');
    return [];
  }
  
  // Assign some recent calves to breeding records (50% of calves)
  const calvesToAssign = recentCalves.filter(() => Math.random() < 0.5);
  
  // Create breeding records for each mature cow
  for (const cow of matureCows) {
    const sire = matureBulls[Math.floor(Math.random() * matureBulls.length)];
    
    // Determine if this cow has a calf to assign
    const calfToAssign = calvesToAssign.find(calf => calf.damId === cow.id);
    
    // Create 1-3 breeding records per cow
    const recordsCount = Math.floor(Math.random() * 3) + 1;
    
    for (let i = 0; i < recordsCount; i++) {
      // Most recent breeding first, then progressively older
      const breedingDate = new Date();
      breedingDate.setDate(breedingDate.getDate() - (i * 150 + Math.floor(Math.random() * 30)));
      
      const expectedCalvingDate = new Date(breedingDate);
      expectedCalvingDate.setDate(expectedCalvingDate.getDate() + 283);
      
      const pregnancyCheckDate = new Date(breedingDate);
      pregnancyCheckDate.setDate(pregnancyCheckDate.getDate() + 30);
      
      // Only the most recent breeding can have an assigned calf
      const isFirstRecord = i === 0;
      const hasCalf = isFirstRecord && calfToAssign;
      
      // Properly type these variables with union types
      let calvingDate: Date | null = null;
      let calvingEase: CalvingEase | null = null;
      
      if (hasCalf) {
        calvingDate = calfToAssign?.dateOfBirth;
        // Random calving ease with bias toward easy
        const easeOptions = [
          CalvingEase.Easy, CalvingEase.Easy, CalvingEase.Easy,
          CalvingEase.Moderate, CalvingEase.Moderate,
          CalvingEase.Assisted, CalvingEase.Difficult, CalvingEase.CSection
        ];
        calvingEase = easeOptions[Math.floor(Math.random() * easeOptions.length)];
      }
      
      // Determine pregnancy status based on dates
      // Properly type this variable
      let pregnancyStatus: PregnancyStatus | undefined;
      if (calvingDate) {
        pregnancyStatus = PregnancyStatus.Open; // Already calved
      } else if (breedingDate > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)) {
        pregnancyStatus = PregnancyStatus.Unknown; // Too early to check
      } else {
        // Random status with bias toward pregnant
        const statusOptions = [
          PregnancyStatus.Pregnant, PregnancyStatus.Pregnant, PregnancyStatus.Pregnant,
          PregnancyStatus.Open, PregnancyStatus.Aborted
        ];
        pregnancyStatus = statusOptions[Math.floor(Math.random() * statusOptions.length)];
      }
      
      const breedingRecord = await prisma.breedingRecord.create({
        data: {
          breedingDate,
          breedingType: Math.random() < 0.8 ? BreedingType.Natural : BreedingType.AI,
          expectedCalvingDate,
          pregnancyCheckDate,
          pregnancyStatus,
          calvingDate,
          calvingEase,
          calvingNotes: calvingEase && calvingEase !== CalvingEase.Easy ? 
            `Needed assistance with calving. ${calfToAssign?.birthWeight}lbs calf.` : null,
          cowId: cow.id,
          sireId: sire.id,
          calfId: hasCalf ? calfToAssign?.id : null,
        }
      });

      // Create corresponding AnimalEvent for breeding record
      await prisma.animalEvent.create({
        data: {
          eventDate: breedingDate,
          eventType: 'BREEDING',
          notes: `Breeding record for cow ${cow.tagNumber} and bull ${sire.tagNumber}`,
          animalId: cow.id,
          teamId: cow.teamId,
          recordType: 'BREEDING',
          recordId: breedingRecord.id,
        }
      });

      breedingRecords.push(breedingRecord);
      console.log(`Created breeding record: Cow ${cow.tagNumber} × Bull ${sire.tagNumber}`);
    }
  }
  
  return breedingRecords;
}

/**
 * Create health records for animals
 */
export async function createHealthRecords(
  animals: AnimalHM[],
  medications: Medication[],
  cfg?: SeederConfig
): Promise<HealthRecord[]> {
  console.log('Creating health records...');
  
  const healthRecords = [] as HealthRecord[];
  const defaultRange = RANDOMIZATION.healthRecordsPerAnimal;
  const range = cfg?.RANDOMIZATION?.healthRecordsPerAnimal ?? defaultRange;
  
  // Create health records for each animal based on config range
  for (const animal of animals) {
    // Ensure min and max have fallback values
    const min = range.min ?? defaultRange.min;
    const max = range.max ?? defaultRange.max;
    const recordsCount = Math.floor(Math.random() * (max - min + 1)) + min;
    
    for (let i = 0; i < recordsCount; i++) {
      // Record date between animal's birth and today
      const birthDate = new Date(animal.dateOfBirth);
      const today = new Date();
      const recordDate = new Date(
        birthDate.getTime() + Math.random() * (today.getTime() - birthDate.getTime())
      );
      
      // Randomly select record type
      const recordTypes = Object.values(HealthRecordType);
      const type = recordTypes[Math.floor(Math.random() * recordTypes.length)];
      
      // Randomly select medication (50% chance of having medication)
      const medicationId = Math.random() < 0.5 ? 
        medications[Math.floor(Math.random() * medications.length)].id : 
        null;
      
      // Properly type these variables with union types to allow both null and their respective types
      let diagnosis: string | null = null;
      let notes: string | null = null;
      let withdrawalDate: Date | null = null;
      let cost: number | null = null;
      let administeredBy: string | null = null;
      
      switch (type) {
        case HealthRecordType.Vaccination:
          notes = `Routine ${medicationId ? 'vaccination' : 'annual vaccines'} administered`;
          cost = 5 + Math.random() * 10;
          administeredBy = ['John Smith', 'Dr. Sarah Wilson', 'Farm Manager', 'Vet Tech'][Math.floor(Math.random() * 4)];
          break;
        case HealthRecordType.Treatment:
          diagnosis = ['Pinkeye', 'Respiratory infection', 'Foot rot', 'Parasite treatment'][Math.floor(Math.random() * 4)];
          notes = `Treated for ${diagnosis}`;
          withdrawalDate = new Date(recordDate);
          withdrawalDate.setDate(withdrawalDate.getDate() + 21);
          cost = 15 + Math.random() * 30;
          administeredBy = ['John Smith', 'Dr. Sarah Wilson', 'Farm Manager', 'Vet Tech'][Math.floor(Math.random() * 4)];
          break;
        case HealthRecordType.Illness:
          diagnosis = ['Pneumonia', 'Scours', 'Bloat', 'Pink eye'][Math.floor(Math.random() * 4)];
          notes = `Observed signs of ${diagnosis}`;
          break;
        case HealthRecordType.Injury:
          diagnosis = ['Laceration', 'Lameness', 'Horn injury', 'Eye injury'][Math.floor(Math.random() * 4)];
          notes = `${diagnosis} observed and treated`;
          break;
        case HealthRecordType.Procedure:
          notes = ['Dehorning', 'Castration', 'Hoof trimming', 'Pregnancy check'][Math.floor(Math.random() * 4)];
          break;
      }
      
      const healthRecord = await prisma.healthRecord.create({
        data: {
          recordDate,
          type,
          diagnosis,
          notes,
          cost,
          administeredBy,
          withdrawalDate,
          animalId: animal.id,
          medicationId,
        }
      });

      // Create corresponding AnimalEvent for health record
      await prisma.animalEvent.create({
        data: {
          eventDate: recordDate,
          eventType: type === 'Vaccination' ? 'VACCINATION' :
                     type === 'Treatment' ? 'TREATMENT' :
                     type === 'Illness' ? 'ILLNESS' :
                     type === 'Injury' ? 'INJURY' :
                     type === 'Procedure' ? 'PROCEDURE' : 'OTHER',
          notes: `Health record for animal ${animal.tagNumber}: ${notes}`,
          animalId: animal.id,
          teamId: animal.teamId,
          recordType: 'HEALTH',
          recordId: healthRecord.id,
        }
      });

      healthRecords.push(healthRecord);
    }
  }
  
  console.log(`Created ${healthRecords.length} health records`);
  return healthRecords;
}

/**
 * Create weight records for animals
 */
export async function createWeightRecords(animals: AnimalHM[], cfg?: SeederConfig): Promise<WeightRecord[]> {
  console.log('Creating weight records...');
  
  const weightRecords = [] as WeightRecord[];
  const defaultRange = RANDOMIZATION.weightRecordsPerAnimal;
  const range = cfg?.RANDOMIZATION?.weightRecordsPerAnimal ?? defaultRange;
  
  // Create weight records for each animal based on config range
  for (const animal of animals) {
    // Ensure min and max have fallback values
    const min = range.min ?? defaultRange.min;
    const max = range.max ?? defaultRange.max;
    const recordsCount = Math.floor(Math.random() * (max - min + 1)) + min;
    
    const birthDate = new Date(animal.dateOfBirth);
    const today = new Date();
    const totalDays = Math.max(1, Math.floor((today.getTime() - birthDate.getTime()) / (24 * 60 * 60 * 1000)));
    
    // Initial weight is birth weight
    let lastWeight = animal.birthWeight || 70;
    
    for (let i = 0; i < recordsCount; i++) {
      // Evenly space weight records through animal's life
      const daysFromBirth = Math.floor(totalDays * (i + 1) / (recordsCount + 1));
      const recordDate = new Date(birthDate);
      recordDate.setDate(birthDate.getDate() + daysFromBirth);
      
      // Calculate weight gain - younger animals gain faster
      const dailyGain = animal.sex === Sex.Male ? 
        (2.5 - 1.5 * (daysFromBirth / 730)) : // Bulls gain 1-2.5 lbs/day
        (2.0 - 1.3 * (daysFromBirth / 730));  // Cows gain 0.7-2 lbs/day
        
      // Calculate new weight with some randomness
      lastWeight += dailyGain * (daysFromBirth / recordsCount) * (0.9 + Math.random() * 0.2);
      
      const weightRecord = await prisma.weightRecord.create({
        data: {
          recordDate,
          weightLbs: lastWeight,
          notes: i === 0 ? 'Initial weight' : i === recordsCount - 1 ? 'Current weight' : null,
          animalId: animal.id,
        }
      });

      // Create corresponding AnimalEvent for weight record
      await prisma.animalEvent.create({
        data: {
          eventDate: recordDate,
          eventType: 'WEIGHT',
          notes: `Weight record for animal ${animal.tagNumber}: ${lastWeight.toFixed(2)} lbs`,
          animalId: animal.id,
          teamId: animal.teamId,
          recordType: 'WEIGHT',
          recordId: weightRecord.id,
        }
      });

      weightRecords.push(weightRecord);
    }
  }
  
  console.log(`Created ${weightRecords.length} weight records`);
  return weightRecords;
}

/**
 * Seed all herd management data for a team
 */
export async function seedHerdManagementData(teamId: string, cfg?: SeederConfig): Promise<any> {
  console.log(`Seeding herd management data for team ${teamId}...`);
  
  try {
    const enabled = cfg?.HERD_MANAGEMENT?.enabled ?? HERD_MANAGEMENT.enabled;
    if (!enabled) {
      console.log('Herd management data generation is disabled in configuration');
      return {
        skipped: true,
        reason: 'HERD_MANAGEMENT.enabled is set to false'
      };
    }

    const doBreeds = cfg?.HERD_MANAGEMENT?.createBreeds ?? HERD_MANAGEMENT.createBreeds;
    const doMeds = cfg?.HERD_MANAGEMENT?.createMedications ?? HERD_MANAGEMENT.createMedications;
    const doBreedRecs = cfg?.HERD_MANAGEMENT?.createBreedingRecords ?? HERD_MANAGEMENT.createBreedingRecords;
    const doHealthRecs = cfg?.HERD_MANAGEMENT?.createHealthRecords ?? HERD_MANAGEMENT.createHealthRecords;
    const doWeightRecs = cfg?.HERD_MANAGEMENT?.createWeightRecords ?? HERD_MANAGEMENT.createWeightRecords;

    const breeds = doBreeds ? await createBreeds() : [];
    const zones = await prisma.zone.findMany({ where: { location: { teamId } } });
    const pastures = await createPastures(teamId, zones, cfg);
    const herds = await createHerds(teamId, cfg);
    const medications = doMeds ? await createMedications(teamId) : [];
    const animals = await createAnimals(teamId, breeds, pastures, herds, cfg);

    const recentCalves = animals.filter(a => (Date.now() - new Date(a.dateOfBirth).getTime()) < 365 * 24 * 60 * 60 * 1000);
    const breedingRecords = doBreedRecs ? await createBreedingRecords(animals, recentCalves) : [];
    const healthRecords = doHealthRecs ? await createHealthRecords(animals, medications, cfg) : [];
    const weightRecords = doWeightRecs ? await createWeightRecords(animals, cfg) : [];

    // Additional animal events (local helper) honoring cfg
    const extraEventsEnabled = cfg?.HERD_MANAGEMENT?.animalEvents?.enabled ?? HERD_MANAGEMENT.animalEvents.enabled;
    if (extraEventsEnabled) {
      const defaultEventsPerDay = HERD_MANAGEMENT.animalEvents.eventsPerDay;
      const eventsPerDay = {
        min: cfg?.HERD_MANAGEMENT?.animalEvents?.eventsPerDay?.min ?? defaultEventsPerDay.min,
        max: cfg?.HERD_MANAGEMENT?.animalEvents?.eventsPerDay?.max ?? defaultEventsPerDay.max
      };
      await seedAnimalEventsLocal(teamId, animals, eventsPerDay, cfg);
    }

    console.log('Herd management data seeded successfully!');
    return {
      breeds,
      pastures,
      herds,
      medications,
      animals,
      breedingRecords,
      healthRecords,
      weightRecords,
    };
  } catch (error) {
    console.error('Error seeding herd management data:', error);
    throw error;
  }
}

// Local helper now accepts cfg
async function seedAnimalEventsLocal(teamId: string, animals: AnimalHM[], eventsPerDay: { min: number; max: number }, cfg?: SeederConfig) {
  console.log(`Would create ${eventsPerDay.min}-${eventsPerDay.max} animal events per day based on config`);
  // If you later implement, use cfg.TIME_RANGE.daysOfData for range and distribute timestamps accordingly.
}

/**
 * Helper function to seed animal events based on config
 */
async function seedAnimalEvents(teamId: string, animals: AnimalHM[], eventsPerDay: { min: number, max: number }) {
  // This would be implemented in the events.ts module but we're calling it here
  // based on the HERD_MANAGEMENT.animalEvents config
  
  // For now, just log that we would be creating events
  console.log(`Would create ${eventsPerDay.min}-${eventsPerDay.max} animal events per day based on config`);
}
