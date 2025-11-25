export interface Breed {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  animals?: any[];
}

export type CreateBreedInput = Omit<Breed, 'id' | 'createdAt' | 'updatedAt' | 'animals'>;
export type UpdateBreedInput = Partial<CreateBreedInput>;
