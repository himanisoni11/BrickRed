import { Sex, AnimalStatus, AnimalClassification } from '../enums';

export interface AnimalHM {
  id: string;
  tagNumber: string;
  name: string | null;
  sex: Sex;
  dateOfBirth: Date;
  status: AnimalStatus;
  classification: AnimalClassification | null;
  notes: string | null;
  acquisitionDate: Date | null;
  acquisitionCost: number | null;
  saleDate: Date | null;
  salePrice: number | null;
  causeOfDeath: string | null;
  birthWeight: number | null;
  weaningWeight: number | null;
  yearlingWeight: number | null;
  currentWeight: number | null;
  imageUrl: string | null;
  breedId: string | null;
  damId: string | null;
  sireId: string | null;
  currentPastureId: string | null;
  teamId: string;
  herdId: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  breed?: any;
  dam?: AnimalHM;
  sire?: AnimalHM;
  offspringFromDam?: AnimalHM[];
  offspringFromSire?: AnimalHM[];
  currentPasture?: any;
  team?: any;
  herd?: any;
  healthRecords?: any[];
  weightRecords?: any[];
  breedingRecordsAsCow?: any[];
  breedingRecordsAsSire?: any[];
  calves?: any[];
  events?: any[];
}

export type CreateAnimalHMInput = Omit<AnimalHM, 'id' | 'createdAt' | 'updatedAt' | 'breed' | 'dam' | 'sire' | 'offspringFromDam' | 'offspringFromSire' | 'currentPasture' | 'team' | 'herd' | 'healthRecords' | 'weightRecords' | 'breedingRecordsAsCow' | 'breedingRecordsAsSire' | 'calves' | 'events'>;
export type UpdateAnimalHMInput = Partial<CreateAnimalHMInput>;
