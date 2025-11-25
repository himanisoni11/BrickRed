import { AnimalEventType, AnimalEventLinkedRecordType } from '../enums';

export interface AnimalEvent {
  id: string;
  eventDate: Date;
  eventType: AnimalEventType;
  notes: string | null;
  cost: number | null;
  revenue: number | null;
  animalId: string;
  batchEventId: string | null;
  pastureId: string | null;
  metadata: Record<string, any> | null;
  recordType: AnimalEventLinkedRecordType | null;
  recordId: string | null;
  recordedBy: string | null;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  animal?: any;
  batchEvent?: any;
  pasture?: any;
  team?: any;
  healthRecord?: any;
  weightRecord?: any;
  breedingRecord?: any;
}

export type CreateAnimalEventInput = Omit<AnimalEvent, 'id' | 'createdAt' | 'updatedAt' | 'animal' | 'batchEvent' | 'pasture' | 'team' | 'healthRecord' | 'weightRecord' | 'breedingRecord'>;
export type UpdateAnimalEventInput = Partial<CreateAnimalEventInput>;
