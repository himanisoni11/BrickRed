export interface Zone {
  id: string;
  name: string;
  description: string | null;
  locationId: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  location?: any;
  devices?: any[];
  pastures?: any[];
}

export type CreateZoneInput = Omit<Zone, 'id' | 'createdAt' | 'updatedAt' | 'location' | 'devices' | 'pastures'>;
export type UpdateZoneInput = Partial<CreateZoneInput>;
