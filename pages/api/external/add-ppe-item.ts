import { NextApiRequest, NextApiResponse } from 'next';
import { withApiKeyAuth } from '../auth/externalApiGaurd';
import { prisma } from '@/lib/prisma';

interface AddPPEItemRequest {
  name: string;
  description?: string;
}

interface AddPPEItemResponse {
  success: boolean;
  message: string;
  data?: {
    id: string;
    name: string;
    description?: string;
    createdAt: Date;
    updatedAt: Date;
  };
}

async function handler(req: NextApiRequest, res: NextApiResponse<AddPPEItemResponse>) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      message: 'Method not allowed. Only POST requests are supported.',
    });
  }

  try {
    const { name, description } = req.body as AddPPEItemRequest;

    // Validate required fields
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'PPE item name is required and must be a non-empty string.',
      });
    }

    // Validate description if provided
    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'PPE item description must be a string if provided.',
      });
    }

    // Trim and sanitize inputs
    const trimmedName = name.trim();
    const trimmedDescription = description?.trim() || undefined;

    // Check if PPE item with the same name already exists
    const existingPPEItem = await prisma.pPEItem.findFirst({
      where: {
        name: {
          equals: trimmedName,
          mode: 'insensitive', // Case-insensitive comparison
        },
      },
    });

    if (existingPPEItem) {
      return res.status(409).json({
        success: false,
        message: `PPE item with name "${trimmedName}" already exists.`,
      });
    }

    // Create the new PPE item
    const newPPEItem = await prisma.pPEItem.create({
      data: {
        name: trimmedName,
        description: trimmedDescription,
      },
    });

    console.log(`PPE Item created successfully: ${newPPEItem.id} - ${newPPEItem.name}`);

    return res.status(201).json({
      success: true,
      message: 'PPE item created successfully.',
      data: {
        id: newPPEItem.id,
        name: newPPEItem.name,
        description: newPPEItem.description || undefined,
        createdAt: newPPEItem.createdAt,
        updatedAt: newPPEItem.updatedAt,
      },
    });

  } catch (error) {
    console.error('Error creating PPE item:', error);

    // Handle specific Prisma errors
    if (error instanceof Error) {
      if (error.message.includes('Unique constraint')) {
        return res.status(409).json({
          success: false,
          message: 'PPE item with this name already exists.',
        });
      }
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error occurred while creating PPE item.',
    });
  }
}

// Export the handler wrapped with API key authentication
export default withApiKeyAuth(handler);
