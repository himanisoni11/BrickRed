import { Zone } from '@/services/zoneService';

export interface LocationData {
  id: string;
  name: string;
}

export interface LocationWithZones {
  locationId: string;
  locationName: string;
  zones: Zone[]; // Updated to use centralized Zone interface
}

export interface LocationDetails {
  data: {
    Zone: Zone[]; // Updated to use centralized Zone interface
    // Add other location details properties as needed
  };
}

