export interface TeamPPEItem {
  id: string;
  teamId: string;
  ppeItemId: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  team?: any;
  ppeItem?: any;
  devicePPE?: any[];
}

export type CreateTeamPPEItemInput = Omit<TeamPPEItem, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'ppeItem' | 'devicePPE'>;
export type UpdateTeamPPEItemInput = Pick<TeamPPEItem, 'active'>;
