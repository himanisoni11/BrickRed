import { Role } from '../enums';

export interface Invitation {
  id: string;
  teamId: string;
  email: string | null;
  role: Role;
  token: string;
  expires: Date;
  invitedBy: string;
  createdAt: Date;
  updatedAt: Date;
  allowedDomains: string[];
  sentViaEmail: boolean;
}

export type CreateInvitationInput = Omit<Invitation, 'id' | 'createdAt' | 'updatedAt'>;
