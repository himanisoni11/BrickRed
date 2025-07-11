/**
 * License module for dynamic seeding
 */
import { LicenseStatus, LicenseType, License, PurchasedLicense, RenewalPeriod } from '@prisma/client';
import { prisma } from '../utils/helpers';

// License type definitions
const LICENSE_TYPES = [
  {
    id: 'standard',
    name: 'Standard',
    description: 'Basic license tier with essential features',
    metadataSchema: {
      schema: {
        type: 'object',
        properties: {
          supportLevel: { type: 'string', enum: ['basic', 'standard'] },
        },
      },
    },
    updatedAt: new Date(),
  },
  {
    id: 'professional',
    name: 'Professional',
    description: 'Advanced license tier with all features',
    metadataSchema: {
      schema: {
        type: 'object',
        properties: {
          supportLevel: { type: 'string', enum: ['basic', 'standard', 'premium'] },
          additionalServices: { type: 'array', items: { type: 'string' } },
        },
      },
    },
    updatedAt: new Date(),
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'Enterprise-grade license with custom features',
    metadataSchema: {
      schema: {
        type: 'object',
        properties: {
          supportLevel: { type: 'string', enum: ['premium', 'dedicated'] },
          additionalServices: { type: 'array', items: { type: 'string' } },
          customFeatures: { type: 'object' },
        },
      },
    },
    updatedAt: new Date(),
  }
];

// License definitions for PPE tenant
const PPE_LICENSES = [
  {
    name: 'PPE Basic Monitoring',
    description: 'Basic PPE compliance monitoring for small sites',
    price: 1999.99,
    type: 'subscription',
    features: ['Basic Compliance Monitoring', 'Daily Reports', 'Email Alerts'],
    maxLocations: 3,
    maxUsers: 5,
    renewalPeriod: RenewalPeriod.MONTHLY,
    metadata: {
      supportLevel: 'basic',
    },
    licenseTypeId: 'standard',
  },
  {
    name: 'PPE Pro Monitoring',
    description: 'Advanced PPE compliance monitoring for medium sites',
    price: 4999.99,
    type: 'subscription',
    features: ['Advanced Compliance Monitoring', 'Real-time Alerts', 'Analytics Dashboard', 'API Access'],
    maxLocations: 10,
    maxUsers: 20,
    renewalPeriod: RenewalPeriod.QUARTERLY,
    metadata: {
      supportLevel: 'premium',
      additionalServices: ['Training', 'Phone Support'],
    },
    licenseTypeId: 'professional',
  },
  {
    name: 'PPE Enterprise',
    description: 'Enterprise-grade PPE compliance solution for large organizations',
    price: 19999.99,
    type: 'subscription',
    features: ['Enterprise Compliance Monitoring', 'Custom Integrations', 'Dedicated Support', 'Advanced Analytics', 'Custom Reporting'],
    maxLocations: 50,
    maxUsers: 100,
    renewalPeriod: RenewalPeriod.ANNUALLY,
    metadata: {
      supportLevel: 'dedicated',
      additionalServices: ['Training', 'Phone Support', 'Onsite Support', 'Custom Development'],
      customFeatures: {
        slaResponseTime: '2 hours',
        dedicatedAccountManager: true,
      },
    },
    licenseTypeId: 'enterprise',
  }
];

// License definitions for Farm tenant
const FARM_LICENSES = [
  {
    name: 'Farm Basic',
    description: 'Basic livestock monitoring for small farms',
    price: 1499.99,
    type: 'subscription',
    features: ['Basic Livestock Counting', 'Daily Reports', 'Email Alerts'],
    maxLocations: 2,
    maxUsers: 3,
    renewalPeriod: RenewalPeriod.MONTHLY,
    metadata: {
      supportLevel: 'basic',
    },
    licenseTypeId: 'standard',
  },
  {
    name: 'Farm Pro',
    description: 'Advanced livestock monitoring for medium farms',
    price: 3999.99,
    type: 'subscription',
    features: ['Advanced Livestock Monitoring', 'Real-time Alerts', 'Analytics Dashboard', 'Species Recognition'],
    maxLocations: 5,
    maxUsers: 10,
    renewalPeriod: RenewalPeriod.QUARTERLY,
    metadata: {
      supportLevel: 'premium',
      additionalServices: ['Training', 'Phone Support'],
    },
    licenseTypeId: 'professional',
  },
  {
    name: 'Farm Enterprise',
    description: 'Enterprise-grade livestock management for large operations',
    price: 14999.99,
    type: 'subscription',
    features: ['Enterprise Farm Management', 'Custom Integrations', 'Dedicated Support', 'Advanced Analytics', 'Herd Management'],
    maxLocations: 20,
    maxUsers: 50,
    renewalPeriod: RenewalPeriod.ANNUALLY,
    metadata: {
      supportLevel: 'dedicated',
      additionalServices: ['Training', 'Phone Support', 'Onsite Support', 'Custom Development'],
      customFeatures: {
        slaResponseTime: '4 hours',
        dedicatedAccountManager: true,
      },
    },
    licenseTypeId: 'enterprise',
  }
];

/**
 * Create license types if they don't exist
 */
export async function createLicenseTypes(): Promise<LicenseType[]> {
  console.log('Creating license types...');
  
  const licenseTypes = [] as LicenseType[];
  
  for (const typeData of LICENSE_TYPES) {
    // Check if license type exists
    const existingType = await prisma.licenseType.findUnique({
      where: {
        id: typeData.id,
      },
    });
    
    if (existingType) {
      licenseTypes.push(existingType);
      console.log(`License type ${existingType.name} already exists`);
    } else {
      // Create license type
      const newType = await prisma.licenseType.create({
        data: typeData,
      });
      
      licenseTypes.push(newType);
      console.log(`Created license type: ${newType.name}`);
    }
  }
  
  return licenseTypes;
}

/**
 * Create licenses for a team based on tenant type
 */
export async function createLicenses(teamId: string, tenantType: 'PPE' | 'Farm'): Promise<License[]> {
  console.log(`Creating licenses for ${tenantType} tenant (team ${teamId})...`);
  
  // Get license definitions based on tenant type
  const licenseDefinitions = tenantType === 'PPE' ? PPE_LICENSES : FARM_LICENSES;
  const licenses = [] as License[];
  
  for (const licenseData of licenseDefinitions) {
    // Create license
    const license = await prisma.license.create({
      data: {
        name: licenseData.name,
        description: licenseData.description,
        price: licenseData.price,
        type: licenseData.type,
        features: licenseData.features,
        maxLocations: licenseData.maxLocations,
        maxUsers: licenseData.maxUsers,
        status: LicenseStatus.ACTIVE,
        renewalPeriod: licenseData.renewalPeriod,
        metadata: licenseData.metadata,
        licenseTypeId: licenseData.licenseTypeId,
        teamId,
      },
    });
    
    licenses.push(license);
    console.log(`Created license: ${license.name}`);
  }
  
  return licenses;
}

/**
 * Create purchased licenses for a team
 */
export async function createPurchasedLicenses(teamId: string, licenses: License[]): Promise<PurchasedLicense[]> {
  console.log(`Creating purchased licenses for team ${teamId}...`);
  
  const purchasedLicenses = [] as PurchasedLicense[];
  
  // Get current date for calculating expiration
  const now = new Date();
  
  for (const license of licenses) {
    // Calculate expiration date based on renewal period
    const expiresAt = new Date(now);
    switch (license.renewalPeriod) {
      case RenewalPeriod.MONTHLY:
        expiresAt.setMonth(expiresAt.getMonth() + 1);
        break;
      case RenewalPeriod.QUARTERLY:
        expiresAt.setMonth(expiresAt.getMonth() + 3);
        break;
      case RenewalPeriod.SEMIANNUALLY:
        expiresAt.setMonth(expiresAt.getMonth() + 6);
        break;
      case RenewalPeriod.ANNUALLY:
        expiresAt.setFullYear(expiresAt.getFullYear() + 1);
        break;
      case RenewalPeriod.BIANNUALLY:
        expiresAt.setFullYear(expiresAt.getFullYear() + 2);
        break;
    }
    
    // Set up next renewal date (30 days before expiration)
    const nextRenewalDate = new Date(expiresAt);
    nextRenewalDate.setDate(nextRenewalDate.getDate() - 30);
    
    // Create purchased license
    const purchasedLicense = await prisma.purchasedLicense.create({
      data: {
        teamId,
        licenseId: license.id,
        expiresAt,
        isActive: true,
        nextRenewalDate,
        lastRenewalDate: new Date(now),
        metadata: {
          purchaseOrder: `PO-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
          paymentMethod: 'Credit Card',
        },
        notes: 'Created during demo seeding',
      },
    });
    
    purchasedLicenses.push(purchasedLicense);
    console.log(`Created purchased license for: ${license.name}, expires: ${expiresAt.toLocaleDateString()}`);
  }
  
  return purchasedLicenses;
}

/**
 * Create license data for a team
 */
export async function seedLicenseData(teamId: string, tenantType: 'PPE' | 'Farm'): Promise<any> {
  console.log(`Seeding license data for ${tenantType} tenant (team ${teamId})...`);
  
  try {
    // Create license types
    const licenseTypes = await createLicenseTypes();
    
    // Create licenses
    const licenses = await createLicenses(teamId, tenantType);
    
    // Create purchased licenses
    const purchasedLicenses = await createPurchasedLicenses(teamId, licenses);
    
    console.log('License data seeded successfully!');
    return {
      licenseTypes,
      licenses,
      purchasedLicenses,
    };
  } catch (error) {
    console.error('Error seeding license data:', error);
    throw error;
  }
}
