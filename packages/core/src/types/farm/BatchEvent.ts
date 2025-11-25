import { AnimalEventType } from '../enums';

export interface BatchEvent {
  id: string;
  eventDate: Date;
  eventType: AnimalEventType;
  description: string | null;
  notes: string | null;
  pastureId: string | null;
  recordedBy: string | null;
  metadata: Record<string, any> | null;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  animalEvents?: any[];
  pasture?: any;
  team?: any;
}

export type CreateBatchEventInput = Omit<BatchEvent, 'id' | 'createdAt' | 'updatedAt' | 'animalEvents' | 'pasture' | 'team'>;
export type UpdateBatchEventInput = Partial<CreateBatchEventInput>;
