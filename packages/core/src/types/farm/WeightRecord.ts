export interface WeightRecord {
  id: string;
  recordDate: Date;
  weightLbs: number;
  notes: string | null;
  animalId: string;
  animalEventId: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  animal?: any;
  animalEvent?: any;
}

export type CreateWeightRecordInput = Omit<WeightRecord, 'id' | 'createdAt' | 'updatedAt' | 'animal' | 'animalEvent'>;
export type UpdateWeightRecordInput = Partial<CreateWeightRecordInput>;
