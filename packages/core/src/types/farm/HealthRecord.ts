import { HealthRecordType } from '../enums';

export interface HealthRecord {
  id: string;
  recordDate: Date;
  type: HealthRecordType;
  diagnosis: string | null;
  notes: string | null;
  cost: number | null;
  administeredBy: string | null;
  withdrawalDate: Date | null;
  animalId: string;
  medicationId: string | null;
  animalEventId: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  animal?: any;
  medication?: any;
  animalEvent?: any;
}

export type CreateHealthRecordInput = Omit<HealthRecord, 'id' | 'createdAt' | 'updatedAt' | 'animal' | 'medication' | 'animalEvent'>;
export type UpdateHealthRecordInput = Partial<CreateHealthRecordInput>;
