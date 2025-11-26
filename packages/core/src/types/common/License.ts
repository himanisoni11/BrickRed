import { LicenseStatus, RenewalPeriod } from '../enums';

export interface License {
  id: string;
  name: string;
  description: string | null;
  price: number;
  type: string;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
  teamId: string;
  userLocationId: string | null;
  features: string[];
  maxLocations: number | null;
  maxUsers: number | null;
  vmIPAddress: string | null;
  status: LicenseStatus;
  renewalPeriod: RenewalPeriod;
  licenseTypeId: string | null;
}

export type CreateLicenseInput = Omit<License, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateLicenseInput = Partial<CreateLicenseInput>;


export interface CreateLicenseData {
  name: string;
  description?: string;
  price: number;
  type: string; // Changed from LicenseType to string
  features?: string[];
  maxUsers?: number;
  maxLocations?: number;
  renewalPeriod: RenewalPeriod;
  metadata?: any;
}

