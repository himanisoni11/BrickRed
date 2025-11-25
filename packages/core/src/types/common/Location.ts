export interface Location {
  id: string;
  name: string;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;
  addressL1: string;
  addressL2: string | null;
  city: string;
  email: string | null;
  phone: string;
  state: string;
  zip: string;

  // Relations
  team?: any;
  animals?: any[];
  locationLicenses?: any[];
  userLocations?: any[];
  zones?: any[];
  locationVendors?: any[];
}

export type CreateLocationInput = Omit<Location, 'id' | 'createdAt' | 'updatedAt'>;
export type UpdateLocationInput = Partial<CreateLocationInput>;
