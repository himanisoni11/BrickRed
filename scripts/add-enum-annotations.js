#!/usr/bin/env node

/**
 * Add @@schema annotations to enums and ignored models
 */

const fs = require('fs');
const path = require('path');

const schemaPath = path.join(__dirname, '../packages/database/prisma/schema.prisma');
let content = fs.readFileSync(schemaPath, 'utf-8');

// Jackson models (ignored, shared) - SSO/SAML
const JACKSON_MODELS = ['jackson_store', 'jackson_index', 'jackson_ttl'];

// Shared enums (used across both tenants)
const SHARED_ENUMS = [
  'EventType', 'RenewalPeriod', 'LicenseStatus', 'Action', 'Resource', 'Role',
  'NotificationStatus', 'NotificationType', 'NotificationPosition',
  'DigestFrequency', 'DeviceStatus', 'DeviceType', 'ReportType', 'ReportFormat'
];

// PPE-specific enums
const PPE_ENUMS = ['Severity', 'DetectionStatus'];

// Farm-specific enums
const FARM_ENUMS = [
  'Sex', 'AnimalStatus', 'HealthRecordType', 'BreedingType',
  'CalvingEase', 'PregnancyStatus', 'AnimalClassification',
  'AnimalEventType', 'AnimalEventLinkedRecordType'
];

function addEnumSchemaAnnotation(enumName, schemaName) {
  const enumRegex = new RegExp(`(enum ${enumName}\\s*{[^}]+)(\\n})`, 's');
  
  content = content.replace(enumRegex, (match, enumBody, closingBrace) => {
    if (enumBody.includes('@@schema')) {
      console.log(`⏭️  ${enumName} already has @@schema annotation`);
      return match;
    }
    return `${enumBody}\n\n  @@schema("${schemaName}")${closingBrace}`;
  });
}

function addModelSchemaAnnotation(modelName, schemaName) {
  const modelRegex = new RegExp(`(model ${modelName}\\s*{[^}]+)(\\n})`, 's');
  
  content = content.replace(modelRegex, (match, modelBody, closingBrace) => {
    if (modelBody.includes('@@schema')) {
      console.log(`⏭️  ${modelName} already has @@schema annotation`);
      return match;
    }
    // Add before @@ignore if it exists, otherwise at the end
    if (modelBody.includes('@@ignore')) {
      return modelBody.replace('@@ignore', `@@schema("${schemaName}")\n  @@ignore`) + closingBrace;
    }
    return `${modelBody}\n\n  @@schema("${schemaName}")${closingBrace}`;
  });
}

console.log('🔄 Adding schema annotations to enums and ignored models...\n');

console.log('🔒 Adding jackson models (SSO/SAML - shared)...');
JACKSON_MODELS.forEach(model => addModelSchemaAnnotation(model, 'shared_schema'));

console.log('📦 Adding shared enums...');
SHARED_ENUMS.forEach(enumName => addEnumSchemaAnnotation(enumName, 'shared_schema'));

console.log('🦺 Adding PPE enums...');
PPE_ENUMS.forEach(enumName => addEnumSchemaAnnotation(enumName, 'ppe_schema'));

console.log('🚜 Adding Farm enums...');
FARM_ENUMS.forEach(enumName => addEnumSchemaAnnotation(enumName, 'farm_schema'));

fs.writeFileSync(schemaPath, content, 'utf-8');

console.log('\n✅ All enums and ignored models annotated!');
console.log(`📊 Summary:`);
console.log(`   - Jackson models (shared): ${JACKSON_MODELS.length}`);
console.log(`   - Shared enums: ${SHARED_ENUMS.length}`);
console.log(`   - PPE enums: ${PPE_ENUMS.length}`);
console.log(`   - Farm enums: ${FARM_ENUMS.length}`);
console.log(`   - Total: ${JACKSON_MODELS.length + SHARED_ENUMS.length + PPE_ENUMS.length + FARM_ENUMS.length}`);
