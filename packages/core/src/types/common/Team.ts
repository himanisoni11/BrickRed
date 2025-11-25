import { Role } from '../enums';

export interface Team {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  defaultRole: Role;
  createdAt: Date;
  updatedAt: Date;
  billingId: string | null;
  billingProvider: string | null;
  tenantTypeId: string | null;
  useVendors: boolean;
  useHerdManagement: boolean;

  // Relations
  tenantType?: any;
  apiKeys?: any[];
  invitations?: any[];
  availableLicenses?: any[];
  locations?: any[];
  notifications?: any[];
  purchasedLicenses?: any[];
  reports?: any[];
  members?: any[];
  teamPPEItem?: any[];
  teamRoles?: any[];
  theme?: any;
  webhooks?: any[];
  teamLivestockItem?: any[];
  livestockDetections?: any[];
  complianceStatuses?: any[];
  herds?: any[];
  animals?: any[];
  medications?: any[];
  pastures?: any[];
  animalEvents?: any[];
  batchEvents?: any[];
  balanceSheetEntries?: any[];
  assetValuations?: any[];
}

export type CreateTeamInput = Omit<Team, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateTeamInput = Partial<CreateTeamInput>;
