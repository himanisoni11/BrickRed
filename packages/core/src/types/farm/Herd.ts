export interface Herd {
  id: string;
  name: string;
  description: string | null;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;
  
  // Relations
  team?: any;
  animals?: any[];
}

export type CreateHerdInput = Omit<Herd, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'animals'>;
export type UpdateHerdInput = Partial<CreateHerdInput>;
