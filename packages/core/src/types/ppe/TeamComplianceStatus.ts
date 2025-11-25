export interface TeamComplianceStatus {
  id: string;
  name: string;
  code: string;
  description: string | null;
  color: string | null;
  icon: string | null;
  isDefault: boolean;
  order: number;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  team?: any;
  compliances?: any[];
}

export type CreateTeamComplianceStatusInput = Omit<TeamComplianceStatus, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'compliances'>;
export type UpdateTeamComplianceStatusInput = Partial<CreateTeamComplianceStatusInput>;
