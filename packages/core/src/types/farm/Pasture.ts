export interface Pasture {
  id: string;
  name: string;
  description: string | null;
  location: string | null;
  latitude: number | null;
  longitude: number | null;
  sizeAcres: number | null;
  currentCapacity: number | null;
  maxCapacity: number | null;
  notes: string | null;
  teamId: string;
  zoneId: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  team?: any;
  zone?: any;
  animals?: any[];
  animalEvents?: any[];
  batchEvents?: any[];
}

export type CreatePastureInput = Omit<Pasture, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'zone' | 'animals' | 'animalEvents' | 'batchEvents'>;
export type UpdatePastureInput = Partial<CreatePastureInput>;
