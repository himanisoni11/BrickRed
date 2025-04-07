import React from 'react';
import useSWR from 'swr';
import fetcher from '@/lib/fetcher';
import { Device, Camera, ZoneData, LocationWithZones } from './types';

/**
 * Hook to fetch device status summary
 */
export const useStatusSummary = () => {
  return useSWR('/api/devices/status-summary', fetcher);
};

/**
 * Hook to fetch team locations
 */
export const useTeamLocations = (teamSlug: string | undefined) => {
  return useSWR(
    () => (teamSlug ? `/api/teams/${teamSlug}/locations` : null),
    fetcher
  );
};

/**
 * Hook to fetch location details including zones
 */
export const useLocationDetails = (
  teamSlug: string | undefined,
  locationId: string | undefined
) => {
  return useSWR(
    () => {
      if (!teamSlug || !locationId) return null;
      return `/api/teams/${teamSlug}/locations/${locationId}`;
    },
    fetcher
  );
};

/**
 * Hook to fetch all team locations with their zones
 */
export const useAllLocationZones = (teamSlug: string | undefined) => {
  const { data: locationsResponse, error: locationsError, isLoading: locationsLoading } = 
    useTeamLocations(teamSlug);
  
  const locationsData = locationsResponse?.data || [];
  
  const { data: zonesData, error: zonesError, isLoading: zonesLoading } = useSWR(
    () => {
      if (!teamSlug || !locationsData.length) return null;
      return ['all-location-zones', teamSlug, locationsData.map(loc => loc.id).join(',')];
    },
    async () => {
      try {
        const promises = locationsData.map(async (location) => {
          try {
            const response = await fetcher(`/api/teams/${teamSlug}/locations/${location.id}`);
            return {
              locationId: location.id, 
              locationName: location.name,
              zones: response?.data?.Zone || []
            };
          } catch (error) {
            console.error(`Error fetching zones for location ${location.name}:`, error);
            return {
              locationId: location.id,
              locationName: location.name,
              zones: []
            };
          }
        });
        
        const results = await Promise.all(promises);
        return results;
      } catch (error) {
        console.error('Error fetching zones from all locations:', error);
        return [];
      }
    }
  );
  
  const allZones = zonesData?.flatMap(location => 
    location.zones.map(zone => ({
      ...zone,
      locationId: location.locationId,
      locationName: location.locationName
    }))
  ) || [];
  
  return {
    locationsWithZones: zonesData || [],
    allZones,
    isLoading: locationsLoading || zonesLoading,
    error: locationsError || zonesError
  };
};

/**
 * Map API device to camera format
 */
const mapDeviceToCamera = (device: Device): Camera => {
  // Use location from top-level property if zone.location doesn't exist
  
  if (!device) {
    console.error('Invalid device data: device is undefined');
    return {
      id: 'unknown',
      name: 'Unknown Camera',
      zone: 'Unknown Zone',
      location: 'Unknown Location',
      status: 'offline' as const,
      ipAddress: undefined,
      connection: undefined,
      lastSnapshot: undefined
    };
  }
  
  // Extract location name, checking both top-level and nested properties
  let locationName = 'Unknown Location';
  let zoneName = 'Unknown Zone';
  
  // If the device has a direct 'location' property, use it (from API response)
  if (device.location && typeof device.location === 'string') {
    locationName = device.location;
    console.log(`Using location from top-level property: ${locationName}`);
  }
  // If zone is an object with location, use that
  else if (device.zone && typeof device.zone === 'object' && device.zone.location) {
    if (typeof device.zone.location === 'object' && device.zone.location.name) {
      locationName = device.zone.location.name;
    } else if (typeof device.zone.location === 'string') {
      locationName = device.zone.location;
    }
  }
  
  // Handle zone name - could be a string or an object
  if (device.zone) {
    if (typeof device.zone === 'string') {
      zoneName = device.zone;
    } else if (typeof device.zone === 'object' && device.zone.name) {
      zoneName = device.zone.name;
    }
  }
  
  // Handle status in a case-insensitive way
  const normalizedStatus = String(device.status || '').toUpperCase();
  const status: 'online' | 'offline' = 
    normalizedStatus.includes('ONLINE') || normalizedStatus.includes('ACTIVE') 
      ? 'online' 
      : 'offline';
  
  const mappedCamera: Camera = {
    id: device.id,
    name: device.name,
    zone: zoneName,
    location: locationName,
    status,
    ipAddress: device.ipAddress,
    connection: device.config || device.connection,
    lastSnapshot: status === 'online' ? '/images/camera-placeholder-1.jpg' : undefined
  };
  
  console.log('FINAL MAPPED CAMERA:', JSON.stringify(mappedCamera, null, 2));
  return mappedCamera;
};

/**
 * Simplified hook to fetch cameras with proper server-side pagination.
 * This hook fetches cameras from a single zone (or all zones if needed)
 * with pagination support.
 */
export const useCamerasFiltered = (
  teamSlug: string | undefined,
  zones: ZoneData[],
  locationFilter: string,
  zoneFilter: string,
  page: number = 1,
  pageSize: number = 8
) => {
  const relevantZones = React.useMemo(() => {
    const safeZones = Array.isArray(zones) ? zones : [];
    return safeZones.filter(zone => 
      (locationFilter === 'All' || (zone?.locationName && zone.locationName === locationFilter)) &&
      (zoneFilter === 'All' || (zone?.name && zone.name === zoneFilter))
    );
  }, [zones, locationFilter, zoneFilter]);

  const useSpecificZone = zoneFilter !== 'All';
  
  const zoneId = useSpecificZone ? 
    relevantZones.find(z => z.name === zoneFilter)?.id : 
    null;
  
  const specificZoneResult = useSWR(
    () => {
      if (!teamSlug || !useSpecificZone || !zoneId) return null;
      return `/api/teams/${teamSlug}/zones/${zoneId}/devices?page=${page}&pageSize=${pageSize}`;
    },
    async (url) => {
      try {
        const response = await fetcher(url);
        console.log('Zone API response structure:', JSON.stringify(response));
        
        if (!response || !response.data) {
          console.error('Invalid response format from API:', response);
          return {
            data: [],
            meta: { totalCount: 0, currentPage: page, pageSize, totalPages: 0 }
          };
        }
        
        return {
          data: response.data.map(mapDeviceToCamera),
          meta: response.meta || { 
            totalCount: response.data.length, 
            currentPage: page, 
            pageSize, 
            totalPages: Math.ceil(response.data.length / pageSize) 
          }
        };
      } catch (error) {
        console.error('Error fetching zone data:', error);
        throw error;
      }
    },
    { 
      refreshInterval: 30000, 
      revalidateOnFocus: false,
      dedupingInterval: 5000
    }
  );
  
  const multiZoneResult = useSWR(
    () => {
      if (!teamSlug || useSpecificZone || relevantZones.length === 0) return null;
      
      const firstZoneId = relevantZones[0]?.id;
      if (!firstZoneId) return null;
      
      return `/api/teams/${teamSlug}/zones/${firstZoneId}/devices?page=${page}&pageSize=${pageSize}`;
    },
    async (url) => {
      const firstZoneData = await fetcher(url);
      
      if (relevantZones.length === 1) {
        return {
          data: (firstZoneData.data || []).map(mapDeviceToCamera),
          meta: firstZoneData.meta
        };
      }
      
      const otherZonePromises = relevantZones.slice(1).map(async (zone) => {
        if (!zone.id) return [];
        
        try {
          const zoneData = await fetcher(
            `/api/teams/${teamSlug}/zones/${zone.id}/devices?page=1&pageSize=${pageSize*3}`
          );
          return (zoneData.data || []).map(mapDeviceToCamera);
        } catch (err) {
          console.error(`Error fetching devices for zone ${zone.name}:`, err);
          return [];
        }
      });
      
      const otherZoneResults = await Promise.all(otherZonePromises);
      
      const allCameras = [
        ...(firstZoneData.data || []).map(mapDeviceToCamera),
        ...otherZoneResults.flat()
      ];
      
      const totalCount = allCameras.length;
      const startIndex = (page - 1) * pageSize;
      const paginatedCameras = allCameras.slice(startIndex, startIndex + pageSize);
      
      return {
        data: paginatedCameras,
        meta: {
          totalCount,
          currentPage: page,
          pageSize,
          totalPages: Math.ceil(totalCount / pageSize)
        }
      };
    },
    { 
      refreshInterval: 30000, 
      revalidateOnFocus: false,
      dedupingInterval: 5000 
    }
  );
  
  const result = useSpecificZone ? specificZoneResult : multiZoneResult;
  
  const transformedData = React.useMemo(() => {
    if (!result.data) return undefined;
    
    console.log('Raw result data:', JSON.stringify(result.data, null, 2));
    
    if (result.data.data && result.data.meta) {
      // Map each device explicitly to ensure location is properly set
      const transformedCameras = result.data.data.map((device: any) => {
        console.log('Transforming device:', device.id);
        const camera = mapDeviceToCamera(device);
        console.log('Transformed to camera with location:', camera.location);
        return camera;
      });
      
      return {
        data: transformedCameras,
        meta: result.data.meta
      };
    }
    
    const cameras = Array.isArray(result.data) ? result.data.map(mapDeviceToCamera) : [];
    
    return {
      data: cameras,
      meta: {
        totalCount: cameras.length,
        currentPage: page,
        pageSize,
        totalPages: Math.ceil(cameras.length / pageSize)
      }
    };
  }, [result.data, page, pageSize]);
  
  return {
    data: transformedData,
    error: result.error,
    isLoading: result.isLoading,
    mutate: result.mutate
  };
};
