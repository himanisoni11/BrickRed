// Tenant Type Configuration
export const TENANT_TYPE: 'PPE' | 'Farm'  = 'Farm'; // Options: 'PPE' or 'Farm'

// Company Configuration
export const COMPANY_NAME = `farmco`; // Will be used for team name
export const COMPANY_SLUG = ''; // Leave empty to auto-generate from company name
export const COMPANY_DOMAIN = ''; // Leave empty to auto-generate from slug

// Theme Configuration
export const THEME = {
  primaryColor: '#bb1f26', 
  secondaryColor: '#17365e', 
  logo: '', // URL to logo image
};

// User Configuration
export const ADMIN_USER = {
  firstName: 'Admin',
  lastName: 'User',
  email: '', // Leave empty to auto-generate based on company domain
  password: '1234567890', // Default password
};

// Data Volume Configuration
export const DATA_VOLUME = {
  locations: 13, // Number of locations to create
  zonesPerLocation: 1, // Number of zones per location
  devicesPerZone: 1, // Number of devices (cameras) per zone
  workersCount: 0, // Number of workers for PPE compliance data
  livestockCount: 3, // Number of livestock types for Farm tenant
  ppeItemsCount: 2, // Number of active PPE items for PPE tenant
  animalCount: 50, // Number of animals to create for herd management
  pastureCount: 5, // Number of pastures to create (limited by PASTURE_NAMES in randomData.ts)
  herdCount: 4, // Number of herds to create (limited by HERD_NAMES in randomData.ts)
};

// Time Range Configuration
export const TIME_RANGE = {
  daysOfData: 90, // Number of days to generate historical data
  entriesPerDay: {
    min: 2, // Minimum entries per day
    max: 5, // Maximum entries per day
  },
};

// Randomization Configuration
export const RANDOMIZATION = {
  deviceOfflineChance: 0.2, // Probability of a device being offline (0-1)
  complianceViolationChance: 0.8, // Probability of PPE compliance violation (0-1)
  livestockConfidenceRange: { min: 0.7, max: 0.98 }, // Range for livestock detection confidence
  healthRecordsPerAnimal: { min: 0, max: 5 }, // Range for number of health records per animal
  weightRecordsPerAnimal: { min: 1, max: 8 }, // Range for number of weight records per animal
  breedingSuccessRate: 0.75, // Probability of successful breeding (0-1)
};

// Database Configuration
export const DATABASE_OPTIONS = {
  cleanBeforeSeeding: true, // Set to false to keep existing data
};


// FILTER_DEVICES Configuration
export const FILTER_DEVICES = {
  create: true, //set to create filter devices
};

// Herd Management Configuration
export const HERD_MANAGEMENT = {
  enabled: true, // Set to false to skip herd management data generation
  createBreeds: true, // Set to false to skip breed creation
  createMedications: true, // Set to false to skip medication creation
  createBreedingRecords: true, // Set to false to skip breeding records
  createHealthRecords: true, // Set to false to skip health records
  createWeightRecords: true, // Set to false to skip weight records
  ageRangeForCattle: { // Age range in years for adult cattle
    bulls: { min: 2, max: 6 },
    cows: { min: 2, max: 8 },
    calves: { max: 1 } // Calves are 0-1 years old
  },
  animalEvents: {
    enabled: true, // Set to false to skip animal event generation
    eventsPerDay: { min: 2, max: 6 } // Range for number of events per day
  }
};

// Livestock Detection Configuration
export const LIVESTOCK_DETECTION = {
  enabled: true, // Set to false to skip livestock detection data generation
  detectionsPerDay: { min: 2, max: 8 }, // Range for number of detections per day
  countRange: { min: 1, max: 50 }, // Range for livestock count in each detection
  modifiedDetectionChance: 0.2 // Probability of a detection being manually modified (0-1)
};

// Financial Data Configuration
export const FINANCIAL_DATA = {
  enabled: true, // Set to false to skip financial data generation
  balanceSheet: {
    enabled: true, // Set to false to skip balance sheet entries
    monthsOfData: 12, // Number of months of balance sheet data to generate
    baseValues: {
      cashAndEquivalents: 50000, // Starting cash value
      livestock: 150000, // Starting livestock asset value
      equipment: 75000, // Starting equipment value
      land: 500000, // Land value (typically stable)
      accountsPayable: 25000, // Starting accounts payable
      loansPayable: 300000, // Starting loan balance
      ownerEquity: 450000 // Starting owner equity
    },
    monthlyGrowth: {
      min: 0.95, // Minimum monthly multiplier (5% decline)
      max: 1.08 // Maximum monthly multiplier (8% growth)
    }
  },
  assetValuation: {
    enabled: true, // Set to false to skip asset valuation entries
    monthsOfData: 12, // Number of months of asset valuation data to generate
    assetTypes: ['Cattle', 'Equipment', 'Land', 'Feed Inventory'], // Types of assets to track
    baseValues: {
      Cattle: 2500, // Value per head of cattle
      Equipment: 15000, // Value per piece of equipment
      Land: 5000, // Value per acre
      'Feed Inventory': 10000 // Base feed inventory value
    },
    volatility: {
      Cattle: 0.15, // 15% volatility for cattle prices
      Equipment: 0.05, // 5% volatility for equipment (depreciation mostly)
      Land: 0.03, // 3% volatility for land (quite stable)
      'Feed Inventory': 0.25 // 25% volatility for feed prices
    }
  }
};
