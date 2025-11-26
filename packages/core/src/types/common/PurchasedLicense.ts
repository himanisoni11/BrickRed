import { LocationLicense } from './LocationLicense';
import { License } from './License';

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
  // Optional relational properties populated by API
  locationLicense?: LocationLicense[];
  userLicense?: any[];
  License?: License;
}

export type CreatePurchasedLicenseInput = Omit<PurchasedLicense, 'id' | 'purchasedAt'>;
export type UpdatePurchasedLicenseInput = Partial<CreatePurchasedLicenseInput>;
