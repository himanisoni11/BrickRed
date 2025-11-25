import { BreedingType, PregnancyStatus, CalvingEase } from '../enums';

export interface BreedingRecord {
  id: string;
  breedingDate: Date;
  breedingType: BreedingType;
  expectedCalvingDate: Date | null;
  pregnancyCheckDate: Date | null;
  pregnancyStatus: PregnancyStatus | null;
  notes: string | null;
  calvingDate: Date | null;
  calvingEase: CalvingEase | null;
  calvingNotes: string | null;
  cowId: string;
  sireId: string;
  calfId: string | null;
  animalEventId: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  cow?: any;
  sire?: any;
  calf?: any;
  animalEvent?: any;
}

export type CreateBreedingRecordInput = Omit<BreedingRecord, 'id' | 'createdAt' | 'updatedAt' | 'cow' | 'sire' | 'calf' | 'animalEvent'>;
export type UpdateBreedingRecordInput = Partial<CreateBreedingRecordInput>;
