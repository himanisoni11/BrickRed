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
 * @example
 * // Database PPE item name -> Compliance JSON field name
 * 'Hard Hat' -> 'HardHatCompliance'
 * 'Safety Vest' -> 'VestCompliance'
 * 
 * @constant {Record<string, string>}
 */
export const PPE_COMPLIANCE_MAP: Record<string, string> = {
  'Hard Hat': 'HardHatCompliance',
  'Safety Vest': 'VestCompliance',
  'Safety Gloves': 'GlovesCompliance',
  'Safety Glasses': 'SafetyGlassesCompliance',
  'Safety Boots': 'Steel-toeBootsCompliance',
  'Ear Protection': 'EarProtectionCompliance',
  'Face Shield': 'RespiratoryMaskCompliance', // Note: Reusing RespiratoryMask field for Face Shield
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
