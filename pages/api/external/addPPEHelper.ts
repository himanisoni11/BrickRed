import { PrismaClient, Severity, DeviceType, DeviceStatus } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Transform compliance values according to requirements
 * Compliant states: true, "true", "True", "yes", "Yes" → "Yes"
 * Non-compliant states: false, "false", "False", "no", "No", null, undefined → "No"
 */
export function transformComplianceValues(compliances: Record<string, any>): Record<string, string> {
  if (!compliances) return {};
  
  const transformed: Record<string, string> = {};
  
  for (const [key, value] of Object.entries(compliances)) {
    if (value === null || value === undefined) {
      transformed[key] = "No";
    } 
    else if (typeof value === 'boolean') {
      // Handle boolean values directly
      transformed[key] = value ? "Yes" : "No";
    }
    else if (typeof value === 'string') {
      // Handle string values - case insensitive
      const normalizedValue = value.toLowerCase().trim();
      if (normalizedValue === 'true' || normalizedValue === 'yes') {
        transformed[key] = "Yes";
      } else if (normalizedValue === 'false' || normalizedValue === 'no') {
        transformed[key] = "No";
      } else {
        // For any other string values, convert to string as-is
        transformed[key] = String(value);
      }
    }
    else {
      // For any other data types, convert to string
      transformed[key] = String(value);
    }
  }
  
  return transformed;
}

/**
 * Extract device serial number from the filter ID
 * Filter ID format: "db8cam13_lehighhansonteh_prd|saferack_person"
 * Returns: "db8cam13"
 */
function extractDeviceSerialNumber(filterId: string): string {
  const parts = filterId.split('_');
  return parts[0] || filterId;
}

/**
 * Adds a single PPE compliance record to the database
 * Can be called by both the single-item and batch endpoints
 */
export async function addPPEComplianceRecord(data: {
  workerid: string;
  filterid: string;
  timestamp: string | Date;
  compliances?: Record<string, any>;
  event_image_perma_url?: string | null;
}) {
  // Validate required fields
  if (!data.workerid || !data.filterid || !data.timestamp) {
    throw new Error('Missing required fields. workerid, filterid, and timestamp are required.');
  }
  
  // Extract device serial number from filter ID
  const deviceSerialNumber = extractDeviceSerialNumber(data.filterid);
  
  // Check if the FilterDevice exists with the given filterId
  let filterDevice = await prisma.filterDevice.findUnique({
    where: { filterId: data.filterid }
  });
  
  if (!filterDevice) {
    console.log(`Filter device with ID ${data.filterid} not found. Creating a new one.`);
    
    try {
      // First try to find a device with the extracted name
      const device = await prisma.device.findFirst({
        where: { name: deviceSerialNumber }
      });

      if(!device){
        //if no device found throw an error
        throw new Error(`Device with serial number ${deviceSerialNumber} not found.`);
      }
      
      // 3. Create the filter device
      filterDevice = await prisma.filterDevice.create({
        data: {
          filterId: data.filterid,
          deviceId: device.id
        }
      });
      
      console.log(`Successfully created new filter device with ID ${data.filterid} linked to device ${deviceSerialNumber}`);
    } catch (error) {
      throw new Error(`Failed to create filter device: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
  
  // Transform compliances object
  const transformedCompliances = transformComplianceValues(data.compliances || {});
  
  // Create new compliance record in database
  const newCompliance = await prisma.pPECompliance.create({
    data: {
      workerId: data.workerid,
      filterId: data.filterid,
      timestamp: new Date(data.timestamp),
      compliances: transformedCompliances,
      imageUrl: data.event_image_perma_url || null,
      severity: Severity.NOT_SET
    }
  });
  
  return newCompliance;
}
