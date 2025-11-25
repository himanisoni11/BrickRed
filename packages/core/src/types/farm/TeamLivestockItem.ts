export interface TeamLivestockItem {
  id: string;
  teamId: string;
  livestockId: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  livestock?: any;
  team?: any;
}

export type CreateTeamLivestockItemInput = Omit<TeamLivestockItem, 'id' | 'createdAt' | 'updatedAt' | 'livestock' | 'team'>;
export type UpdateTeamLivestockItemInput = Pick<TeamLivestockItem, 'active'>;
