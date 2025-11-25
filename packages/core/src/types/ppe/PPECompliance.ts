import { Severity } from '../enums';

export interface PPECompliance {
  id: string;
  workerId: string;
  filterId: string;
  timestamp: Date;
  compliances: Record<string, any> | null;
  imageUrl: string | null;
  severity: Severity;
  statusId: string | null;
  comments: Record<string, any> | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  filterDevice?: any;
  complianceStatus?: any;
}

export type CreatePPEComplianceInput = Omit<PPECompliance, 'id' | 'createdAt' | 'updatedAt' | 'filterDevice' | 'complianceStatus'>;
export type UpdatePPEComplianceInput = Partial<Pick<PPECompliance, 'severity' | 'statusId' | 'comments'>>;
