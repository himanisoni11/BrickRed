export interface License {
  id: string;
  name: string;
  licenseType: string;
  licenseKey: string;
  expiryDate: string;
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateLicenseData {
  name: string;
  licenseType: string;
  licenseKey: string;
  expiryDate: string;
  active: boolean;
}

export interface UpdateLicenseData {
  name?: string;
  licenseType?: string;
  licenseKey?: string;
  expiryDate?: string;
  active?: boolean;
}
