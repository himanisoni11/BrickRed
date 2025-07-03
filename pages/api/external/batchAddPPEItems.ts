import { NextApiRequest, NextApiResponse } from 'next';
import { withApiKeyAuth } from '../auth/externalApiGaurd';
import { addPPEComplianceRecord } from './addPPEHelper';

// Define interfaces for the batch request structure
interface ComplianceRecord {
  workerid: string;
  filterid: string;
  timestamp: string;
  compliances?: Record<string, any>;
  event_image_perma_url?: string;
}

interface BatchRequest {
  json_agg: ComplianceRecord[];
}

// Configure API route to accept larger payloads
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '1mb', // Increase to 10MB or adjust as needed
    },
  },
};

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    // Extract the batch data from the request body
    const requestData = req.body;
    
    // Validate the request structure
    if (!Array.isArray(requestData) || requestData.length === 0 || !requestData[0].json_agg) {
      return res.status(400).json({ 
        error: 'Invalid request format. Expected array with json_agg property.' 
      });
    }
    
    const batchRecords: ComplianceRecord[] = requestData[0].json_agg;
    
    if (!Array.isArray(batchRecords) || batchRecords.length === 0) {
      return res.status(400).json({ 
        error: 'No records found in the batch.' 
      });
    }
    
    // Process each record in the batch
    const results = {
      total: batchRecords.length,
      successful: 0,
      failed: 0,
      errors: [] as { index: number; workerid?: string; filterid?: string; error: string }[]
    };
    
    for (let i = 0; i < batchRecords.length; i++) {
      const record = batchRecords[i];
      
      try {
        // Use the shared helper function to add each record
        await addPPEComplianceRecord({
          workerid: record.workerid,
          filterid: record.filterid,
          timestamp: record.timestamp,
          compliances: record.compliances,
          event_image_perma_url: record.event_image_perma_url
        });
        
        results.successful++;
      } catch (error) {
        results.failed++;
        results.errors.push({
          index: i,
          workerid: record.workerid,
          filterid: record.filterid,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }
    
    return res.status(201).json({ 
      success: results.failed === 0,
      message: `Batch processing completed. ${results.successful} records added successfully, ${results.failed} failed.`,
      results
    });
  } catch (error) {
    console.error('Error processing batch:', error);
    return res.status(500).json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}

// Apply API key authentication middleware to the handler
export default withApiKeyAuth(handler);
