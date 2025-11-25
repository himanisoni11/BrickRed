export interface Vendor {
  id: string;
  companyName: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  address: Record<string, any>;
  active: boolean;
  createdAt: Date;
  notes: string | null;

  // Relations
  locations?: any[];
  livestockItems?: any[];
  livestockDetections?: any[];
}

export type CreateVendorInput = Omit<Vendor, 'id' | 'createdAt' | 'locations' | 'livestockItems' | 'livestockDetections'>;
export type UpdateVendorInput = Partial<CreateVendorInput>;
