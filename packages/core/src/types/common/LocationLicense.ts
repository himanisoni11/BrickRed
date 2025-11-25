export interface LocationLicense {
  id: string;
  locationId: string;
  purchasedLicenseId: string;
  assignedAt: Date;
  expiresAt: Date | null;
  isActive: boolean;
}

export type CreateLocationLicenseInput = Omit<LocationLicense, 'id' | 'assignedAt'>;
export type UpdateLocationLicenseInput = Partial<Pick<LocationLicense, 'expiresAt' | 'isActive'>>;
