export interface LicenseType {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  description: string | null;
  metadataSchema: Record<string, any> | null;

  // Relations
  licenses?: any[];
}

export type CreateLicenseTypeInput = Omit<LicenseType, 'createdAt' | 'updatedAt' | 'licenses'>;
export type UpdateLicenseTypeInput = Partial<CreateLicenseTypeInput>;
