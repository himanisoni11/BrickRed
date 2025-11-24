/**
 * PPE (Personal Protective Equipment) Configuration Constants
 * 
 * This file centralizes all PPE-related mappings and configurations used across the application.
 * It ensures consistency between database PPE item names and their corresponding compliance fields.
 * 
 * @fileoverview Centralized PPE constants for consistent mapping across APIs and components
 * @author Brickred Systems
 * @version 1.0.0
 */

/**
 * Primary mapping between PPE item names (as stored in database) and their compliance field names
 * 
 * @description Maps the exact PPE item names from the database `PPEItem.name` field 
 * to their corresponding compliance field names in the `PPECompliance.compliances` JSON field.
 * 
 * Updated to match actual database values from Prisma Studio
 */
export const PPE_COMPLIANCE_MAP: Record<string, string> = {
  'Safety Vest': 'VestCompliance',
  'Safety Gloves': 'GlovesCompliance', 
  'Hard Hat': 'HardHatCompliance',
  'Ear Protection': 'EarProtectionCompliance',
  'Safety Glasses': 'SafetyGlassesCompliance',
  'Safety Boots': 'Steel-toeBootsCompliance',
  'Face Shield': 'RespiratoryMaskCompliance',
  'Safe Cage': 'SafeCageCompliance',
};

/**
 * Reverse mapping for API response fields (compliance field -> API response field)
 * 
 * @description Maps compliance field names to API response field names for consistent
 * API responses. Used when transforming database compliance data to API format.
 * 
 * @deprecated This mapping is being phased out in favor of direct PPE item names in API responses
 * @constant {Record<string, string>}
 */
export const API_FIELD_MAP: Record<string, string> = {
  HardHatCompliance: 'hardHat',
  VestCompliance: 'vest',
  GlovesCompliance: 'gloves',
  SafetyGlassesCompliance: 'safetyGlasses',
  'Steel-toeBootsCompliance': 'steelToeBoots',
  EarProtectionCompliance: 'earProtection',
  RespiratoryMaskCompliance: 'respiratoryMask',
  SafeCageCompliance: 'safeCage',
};

/**
 * PPE item icon mapping for UI components
 * 
 * @description Maps PPE item names (lowercase) to their corresponding React icon components.
 * Used in charts, alerts, and other UI components to display appropriate icons.
 * 
 * @constant {Record<string, React.ReactNode>}
 */
export const PPE_ICONS = {
  'hard hat': 'FaHelmetSafety',
  'safety vest': 'FaShirt', 
  'safety gloves': 'FaHand',
  'safety glasses': 'FaGlasses',
  'safety boots': 'FaBootstrap',
  'ear protection': 'FaEarListen',
  'face shield': 'FaHeadSideMask',
  'safe cage': 'FaShieldAlt',
};

/**
 * PPE item color configurations for UI styling
 * 
 * @description Provides consistent color schemes for PPE items across the application.
 * Each PPE item has a background color and text color for visual consistency.
 * 
 * @constant {Record<string, {bg: string, text: string}>}
 */
export const PPE_COLORS = {
  'hard hat': { bg: 'bg-yellow-100', text: 'text-yellow-600' },
  'safety vest': { bg: 'bg-blue-100', text: 'text-blue-600' },
  'safety gloves': { bg: 'bg-pink-100', text: 'text-pink-600' },
  'safety glasses': { bg: 'bg-indigo-100', text: 'text-indigo-600' },
  'safety boots': { bg: 'bg-orange-100', text: 'text-orange-600' },
  'ear protection': { bg: 'bg-purple-100', text: 'text-purple-600' },
  'face shield': { bg: 'bg-green-100', text: 'text-green-600' },
  'safe cage': { bg: 'bg-teal-100', text: 'text-teal-600' },
};

/**
 * Line chart color mapping for trend visualizations
 * 
 * @description Defines specific hex colors for each PPE item when displayed in line charts.
 * Ensures consistent color representation across all trend charts and analytics.
 * 
 * @constant {Record<string, string>}
 */
export const PPE_LINE_COLORS = {
  'hard hat': '#EAB308',
  'safety vest': '#2563EB',
  'safety gloves': '#EC4899',
  'safety glasses': '#3B82F6',
  'safety boots': '#F97316',
  'ear protection': '#8B5CF6',
  'face shield': '#10B981',
  'safe cage': '#14B8A6',
};

/**
 * Utility function to get PPE item name from compliance field
 * 
 * @description Reverse lookup to find PPE item name from compliance field name.
 * Useful when processing compliance data and need to map back to original PPE item names.
 * 
 * @param {string} complianceField - The compliance field name (e.g., 'HardHatCompliance')
 * @returns {string | undefined} The PPE item name or undefined if not found
 * 
 * @example
 * getPPEItemFromComplianceField('HardHatCompliance') // Returns 'Hard Hat'
 * getPPEItemFromComplianceField('VestCompliance') // Returns 'Safety Vest'
 */
export function getPPEItemFromComplianceField(complianceField: string): string | undefined {
  return Object.keys(PPE_COMPLIANCE_MAP).find(
    itemName => PPE_COMPLIANCE_MAP[itemName] === complianceField
  );
}

/**
 * Utility function to get compliance field from PPE item name
 * 
 * @description Direct lookup to get compliance field name from PPE item name.
 * 
 * @param {string} ppeItemName - The PPE item name (e.g., 'Hard Hat')
 * @returns {string | undefined} The compliance field name or undefined if not found
 * 
 * @example
 * getComplianceFieldFromPPEItem('Hard Hat') // Returns 'HardHatCompliance'
 * getComplianceFieldFromPPEItem('Safety Vest') // Returns 'VestCompliance'
 */
export function getComplianceFieldFromPPEItem(ppeItemName: string): string | undefined {
  return PPE_COMPLIANCE_MAP[ppeItemName];
}

/**
 * Get all available PPE item names
 * 
 * @description Returns an array of all available PPE item names from the mapping.
 * Useful for validation and iteration purposes.
 * 
 * @returns {string[]} Array of PPE item names
 */
export function getAllPPEItemNames(): string[] {
  return Object.keys(PPE_COMPLIANCE_MAP);
}

/**
 * Get all available compliance field names
 * 
 * @description Returns an array of all available compliance field names.
 * Useful for database queries and validation.
 * 
 * @returns {string[]} Array of compliance field names
 */
export function getAllComplianceFields(): string[] {
  return Object.values(PPE_COMPLIANCE_MAP);
}

/**
 * Validate PPE item name
 * 
 * @description Checks if a given PPE item name exists in the mapping.
 * 
 * @param {string} ppeItemName - The PPE item name to validate
 * @returns {boolean} True if the PPE item name is valid
 */
export function isValidPPEItemName(ppeItemName: string): boolean {
  return ppeItemName in PPE_COMPLIANCE_MAP;
}

/**
 * Validate compliance field name
 * 
 * @description Checks if a given compliance field name exists in the mapping.
 * 
 * @param {string} complianceField - The compliance field name to validate
 * @returns {boolean} True if the compliance field name is valid
 */
export function isValidComplianceField(complianceField: string): boolean {
  return Object.values(PPE_COMPLIANCE_MAP).includes(complianceField);
}

/**
 * Validate if a compliance value represents a compliant state
 * 
 * @description Checks if a compliance field value indicates that PPE was worn correctly.
 * Accepts: "Yes", "yes", "True", "true", true (boolean)
 * 
 * @param {string | boolean | null | undefined} value - The compliance field value
 * @returns {boolean} True if the value indicates compliance (wearing PPE)
 * 
 * @example
 * isCompliantValue('Yes') // Returns true
 * isCompliantValue('yes') // Returns true
 * isCompliantValue('True') // Returns true  
 * isCompliantValue('true') // Returns true
 * isCompliantValue(true) // Returns true
 * isCompliantValue('No') // Returns false
 * isCompliantValue(null) // Returns false
 * isCompliantValue('') // Returns false
 */
export function isCompliantValue(value: string | boolean | null | undefined): boolean {
  if (value === null || value === undefined) return false;
  
  // Handle boolean values directly
  if (typeof value === 'boolean') {
    return value;
  }
  
  // Handle string values - case insensitive
  if (typeof value === 'string') {
    const normalizedValue = value.toLowerCase().trim();
    return normalizedValue === 'yes' || normalizedValue === 'true';
  }
  
  return false;
}

/**
 * Validate if a compliance value represents a violation state
 * 
 * @description Checks if a compliance field value indicates a PPE violation.
 * Accepts as violations: "No", "no", "False", "false", false (boolean), null, undefined, empty string
 * 
 * @param {string | boolean | null | undefined} value - The compliance field value
 * @returns {boolean} True if the value indicates a violation (not wearing PPE)
 * 
 * @example
 * isViolationValue('No') // Returns true
 * isViolationValue('no') // Returns true
 * isViolationValue('False') // Returns true
 * isViolationValue('false') // Returns true
 * isViolationValue(false) // Returns true
 * isViolationValue(null) // Returns true
 * isViolationValue('Yes') // Returns false
 * isViolationValue(true) // Returns false
 */
export function isViolationValue(value: string | boolean | null | undefined): boolean {
  return !isCompliantValue(value);
}

/**
 * Normalize compliance value for consistent processing
 * 
 * @description Converts compliance values to a standardized format for processing.
 * Uses the same logic as the external API transformation.
 * 
 * @param {string | boolean | null | undefined} value - The compliance field value
 * @returns {'compliant' | 'violation'} Normalized compliance state
 * 
 * @example
 * normalizeComplianceValue('Yes') // Returns 'compliant'
 * normalizeComplianceValue('true') // Returns 'compliant'
 * normalizeComplianceValue(true) // Returns 'compliant'
 * normalizeComplianceValue('No') // Returns 'violation'
 * normalizeComplianceValue(false) // Returns 'violation'
 * normalizeComplianceValue(null) // Returns 'violation'
 */
export function normalizeComplianceValue(value: string | boolean | null | undefined): 'compliant' | 'violation' {
  return isCompliantValue(value) ? 'compliant' : 'violation';
}

/**
 * Get compliance percentage from counts
 * 
 * @description Calculates compliance percentage with proper null handling
 * 
 * @param {number} compliant - Number of compliant records
 * @param {number} total - Total number of records
 * @returns {number} Compliance percentage (0-100)
 */
export function calculateCompliancePercentage(compliant: number, total: number): number {
  if (total === 0) return 0;
  return Math.min(99.9, (compliant / total) * 100);
}
