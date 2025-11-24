import { NextApiRequest, NextApiResponse } from 'next';
import { withApiKeyAuth } from '../auth/externalApiGaurd';
import { addPPEComplianceRecord } from './addPPEHelper';

async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  
  try {
    const { 
      workerid, 
      filterid, 
      timestamp, 
      compliances, 
      event_image_perma_url 
    } = req.body;
    
    const newCompliance = await addPPEComplianceRecord({
      workerid,
      filterid,
      timestamp,
      compliances,
      event_image_perma_url
    });
    
    return res.status(201).json({ 
      success: true, 
      message: 'Compliance record added successfully',
      data: newCompliance
    });
  } catch (error) {
    console.error('Error adding compliance record:', error);
    return res.status(500).json({ 
      error: 'Internal server error', 
      details: error instanceof Error ? error.message : 'Unknown error' 
    });
  }
}

// Apply API key authentication middleware to the handler
export default withApiKeyAuth(handler);
      