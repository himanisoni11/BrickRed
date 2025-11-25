export interface Animal {
  id: string;
  name: string;
  icon: string;
  createdAt: Date;
  updatedAt: Date;
  locationId: string;
  activeAnimal: number;
  inactiveAnimal: number;

  // Relations
  location?: any;
}

export type CreateAnimalInput = Omit<Animal, 'id' | 'createdAt' | 'updatedAt' | 'location'>;
export type UpdateAnimalInput = Partial<CreateAnimalInput>;
