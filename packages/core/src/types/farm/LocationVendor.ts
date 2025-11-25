export interface LocationVendor {
  id: string;
  locationId: string;
  vendorId: string;
  createdAt: Date;
  updatedAt: Date;
  active: boolean;

  // Relations
  location?: any;
  vendor?: any;
}

export type CreateLocationVendorInput = Omit<LocationVendor, 'id' | 'createdAt' | 'updatedAt' | 'location' | 'vendor'>;
export type UpdateLocationVendorInput = Pick<LocationVendor, 'active'>;
