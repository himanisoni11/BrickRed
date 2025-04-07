import fetcher from '@/lib/fetcher';

export interface Zone {
  id: string;
  name: string;
  locationId: string;
}

export const getDevicesByZone = async (teamSlug: string, zoneId: string) => {
  try {
    // You might need to create a dedicated endpoint for this
    // For now, we'll assume we're using a direct zone/devices endpoint
    const response = await fetcher(`/api/zones/${zoneId}/devices`);
    return response || [];
  } catch (error) {
    console.error(`Error fetching devices for zone ${zoneId}:`, error);
    return [];
  }
};
