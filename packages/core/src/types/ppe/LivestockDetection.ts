import { DetectionStatus } from '../enums';

export interface LivestockDetection {
  id: string;
  vendorId: string;
  teamId: string;
  filterId: string;
  timestamp: Date;
  filterRunTimeMs: number;
  type: string;
  count: number;
  manualCount: number | null;
  averageConfidence: number;
  status: DetectionStatus;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  team?: any;
  vendor?: any;
  filterDevice?: any;
}

export type CreateLivestockDetectionInput = Omit<LivestockDetection, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'vendor' | 'filterDevice'>;
export type UpdateLivestockDetectionInput = Partial<Pick<LivestockDetection, 'manualCount' | 'status'>>;
