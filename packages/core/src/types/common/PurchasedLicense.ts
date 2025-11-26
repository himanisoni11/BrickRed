import { LocationLicense } from "./LocationLicense";

export interface PurchasedLicense {
  id: string;
  teamId: string;
  licenseId: string;
  purchasedAt: Date;
  expiresAt: Date | null;
  metadata: Record<string, any> | null;
  isActive: boolean;
  lastRenewalDate: Date | null;
  nextRenewalDate: Date | null;
  notes: string | null;
  locationLicense?: LocationLicense[];
}

export type CreatePurchasedLicenseInput = Omit<PurchasedLicense, 'id' | 'purchasedAt'>;
export type UpdatePurchasedLicenseInput = Partial<CreatePurchasedLicenseInput>;
