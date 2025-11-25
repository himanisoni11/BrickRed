export interface AssetValuation {
  id: string;
  teamId: string;
  assetType: string;
  value: number;
  source: string | null;
  date: Date;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  team?: any;
}

export type CreateAssetValuationInput = Omit<AssetValuation, 'id' | 'createdAt' | 'updatedAt' | 'team'>;
export type UpdateAssetValuationInput = Partial<CreateAssetValuationInput>;
