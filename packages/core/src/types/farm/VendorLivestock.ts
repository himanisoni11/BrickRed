export interface VendorLivestock {
  id: string;
  vendorId: string;
  livestockId: string;
  createdAt: Date;
  updatedAt: Date;
  active: boolean;

  // Relations
  vendor?: any;
  livestock?: any;
}

export type CreateVendorLivestockInput = Omit<VendorLivestock, 'id' | 'createdAt' | 'updatedAt' | 'vendor' | 'livestock'>;
export type UpdateVendorLivestockInput = Pick<VendorLivestock, 'active'>;
