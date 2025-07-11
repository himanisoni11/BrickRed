// Tenant Type Configuration
export const TENANT_TYPE: 'PPE' | 'Farm'  = 'Farm'; // Options: 'PPE' or 'Farm'

// Company Configuration
export const COMPANY_NAME = `Cattle USA`; // Will be used for team name
export const COMPANY_SLUG = ''; // Leave empty to auto-generate from company name
export const COMPANY_DOMAIN = ''; // Leave empty to auto-generate from slug

// Theme Configuration
export const THEME = {
  primaryColor: '#FFA500', 
  secondaryColor: '#FFA500', 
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
};

// Time Range Configuration
export const TIME_RANGE = {
  daysOfData: 10, // Number of days to generate historical data
  entriesPerDay: {
    min: 2, // Minimum entries per day
    max: 10, // Maximum entries per day
  },
};

// Randomization Configuration
export const RANDOMIZATION = {
  deviceOfflineChance: 0.2, // Probability of a device being offline (0-1)
  complianceViolationChance: 0.8, // Probability of PPE compliance violation (0-1)
  livestockConfidenceRange: { min: 0.7, max: 0.98 }, // Range for livestock detection confidence
};

// Database Configuration
export const DATABASE_OPTIONS = {
  cleanBeforeSeeding: true, // Set to false to keep existing data
};


// FILTER_DEVICES Configuration
export const FILTER_DEVICES = {
  create: true, //set to create filter devices
};
