#!/usr/bin/env node

/**
 * Add @@schema annotations to Prisma models
 * Based on user-confirmed categorization
 */

const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '../packages/database/prisma/schema.prisma');
let content = fs.readFileSync(schemaPath, 'utf-8');

// Model categorization based on user input
const SHARED_SCHEMA = [
  'Account', 'User', 'Session', 'VerificationToken', 'PasswordReset',
  'Team', 'TeamMember', 'TeamRole', 'RolePermission', 'Invitation',
  'Location', 'Zone', 'Device', 'TenantType', 'FilterDevice',
  'License', 'LicenseType', 'PurchasedLicense', 'LocationLicense', 'UserLicense', 'UserLocation',
  'Subscription', 'Service', 'Price',
  'Notification', 'NotificationRead',
  'Report', 'ReportParameter', 'ReportDownload',
  'Webhook', 'Theme', 'ApiKey'
];

const PPE_SCHEMA = [
  'PPECompliance', 'PPEItem', 'TeamPPEItem', 'DevicePPE',
  'TeamComplianceStatus', 'LivestockDetection'
];

const FARM_SCHEMA = [
  'Animal', 'AnimalHM', 'Herd', 'Breed',
  'HealthRecord', 'Medication', 'BreedingRecord', 'WeightRecord',
  'AnimalEvent', 'BatchEvent', 'Pasture',
  'BalanceSheetEntry', 'AssetValuation',
  'Vendor', 'VendorLivestock', 'LocationVendor',
  'Livestock', 'TeamLivestockItem'
];

function addSchemaAnnotation(modelName, schemaName) {
  // Find the model definition
  const modelRegex = new RegExp(`(model ${modelName}\\s*{[^}]+)(\\n})`, 's');
  
  content = content.replace(modelRegex, (match, modelBody, closingBrace) => {
    // Check if @@schema already exists
    if (modelBody.includes('@@schema')) {
      console.log(`⏭️  ${modelName} already has @@schema annotation`);
      return match;
    }
    
    // Add @@schema annotation before the closing brace
    return `${modelBody}\n\n  @@schema("${schemaName}")${closingBrace}`;
  });
}

console.log('🔄 Adding schema annotations to models...\n');

// Add annotations for shared_schema models
console.log('📦 Adding shared_schema annotations...');
SHARED_SCHEMA.forEach(model => addSchemaAnnotation(model, 'shared_schema'));

// Add annotations for ppe_schema models
console.log('🦺 Adding ppe_schema annotations...');
PPE_SCHEMA.forEach(model => addSchemaAnnotation(model, 'ppe_schema'));

// Add annotations for farm_schema models
console.log('🚜 Adding farm_schema annotations...');
FARM_SCHEMA.forEach(model => addSchemaAnnotation(model, 'farm_schema'));

// Write the updated content
fs.writeFileSync(schemaPath, content, 'utf-8');

console.log('\n✅ Schema annotations added successfully!');
console.log(`📊 Summary:`);
console.log(`   - Shared models: ${SHARED_SCHEMA.length}`);
console.log(`   - PPE models: ${PPE_SCHEMA.length}`);
console.log(`   - Farm models: ${FARM_SCHEMA.length}`);
console.log(`   - Total: ${SHARED_SCHEMA.length + PPE_SCHEMA.length + FARM_SCHEMA.length}`);
console.log('\n⚠️  Note: Please review the schema file to ensure all models are correctly annotated.');
