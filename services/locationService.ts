// import fetcher from '@/lib/fetcher';

// export interface Location {
//   id: string;
//   name: string;
//   addressL1: string;
//   city: string;
//   state: string;
//   _count?: {
//     zones: number;
//   };
// }

// export interface Zone {
//   id: string;
//   name: string;
//   locationId: string;
//   _count?: {
//     devices: number;
//   };
// }

// export const getLocations = async (teamSlug: string): Promise<Location[]> => {
//   try {
//     const response = await fetcher(`/api/teams/${teamSlug}/locations`);
//     return response.data || [];
//   } catch (error) {
//     console.error('Error fetching locations:', error);
//     return [];
//   }
// };

// export const getLocationDetails = async (teamSlug: string, locationId: string): Promise<Location | null> => {
//   try {
//     const response = await fetcher(`/api/teams/${teamSlug}/locations/${locationId}`);
//     return response.data || null;
//   } catch (error) {
//     console.error(`Error fetching location details for ${locationId}:`, error);
//     return null;
//   }
// };

// export const getZonesByLocation = async (teamSlug: string, locationId: string): Promise<Zone[]> => {
//   try {
//     // Use the location details endpoint which includes zones
//     const locationDetails = await getLocationDetails(teamSlug, locationId);
//     return locationDetails?.zones || [];
//   } catch (error) {
//     console.error(`Error fetching zones for location ${locationId}:`, error);
//     return [];
//   }
// };
