import { Role } from '../enums';

export interface TeamMember {
  id: string;
  teamId: string;
  userId: string;
  role: Role;
  createdAt: Date;
  updatedAt: Date;
  teamRoleId: string;
}

export type CreateTeamMemberInput = Omit<TeamMember, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateTeamMemberInput = Partial<Pick<TeamMember, 'role' | 'teamRoleId'>>;
