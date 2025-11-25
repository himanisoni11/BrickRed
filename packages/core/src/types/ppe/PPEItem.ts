export interface PPEItem {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  teamPPEItem?: any[];
}

export type CreatePPEItemInput = Omit<PPEItem, 'id' | 'createdAt' | 'updatedAt' | 'teamPPEItem'>;
export type UpdatePPEItemInput = Partial<CreatePPEItemInput>;
