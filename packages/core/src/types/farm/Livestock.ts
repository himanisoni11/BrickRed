export interface Livestock {
  id: string;
  name: string;
  icon: string | null;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  teamItems?: any[];
  vendorItems?: any[];
}

export type CreateLivestockInput = Omit<Livestock, 'id' | 'createdAt' | 'updatedAt' | 'teamItems' | 'vendorItems'>;
export type UpdateLivestockInput = Partial<CreateLivestockInput>;
