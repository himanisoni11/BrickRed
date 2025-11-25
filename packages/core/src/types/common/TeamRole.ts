export interface TeamRole {
  id: string;
  name: string;
  teamId: string;

  // Relations
  team?: any;
  permissions?: any[];
  teamMembers?: any[];
}

export type CreateTeamRoleInput = Omit<TeamRole, 'id' | 'team' | 'permissions' | 'teamMembers'>;
export type UpdateTeamRoleInput = Pick<TeamRole, 'name'>;
