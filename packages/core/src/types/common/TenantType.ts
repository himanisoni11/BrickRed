export interface TenantType {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  teams?: any[];
}

export type CreateTenantTypeInput = Omit<TenantType, 'createdAt' | 'updatedAt' | 'teams'>;
export type UpdateTenantTypeInput = Partial<CreateTenantTypeInput>;
