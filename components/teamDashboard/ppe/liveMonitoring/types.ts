export interface Device {
  id: string;
  name: string;
  status: string;
  ipAddress?: string;
  macAddress?: string;
  config?: any;
  connection?: any;
  zone:
    | string
    | {
        name: string;
        location?:
          | {
              name: string;
            }
          | string;
      };
  location?: string; // Added to match actual API response
  lastSnapshot?: string;
}

export interface Camera {
  id: string;
  name: string;
  zone: string;
  location: string;
  status: 'online' | 'offline'; // String literal union type
  ipAddress?: string;
  connection?: any;
  lastSnapshot?: string;
}

export interface ZoneData {
  id: string;
  name: string;
  locationId?: string;
  locationName?: string;
}

export interface LocationData {
  id: string;
  name: string;
}

export interface LocationWithZones {
  locationId: string;
  locationName: string;
  zones: ZoneData[];
}

export interface LocationDetails {
  data: {
    Zone: ZoneData[];
    // Add other location details properties as needed
  };
}
