import { useState, useEffect } from 'react';
import { DeviceStatus } from '@saas-monorepo/database';

export interface DeviceWithCompliance {
  id: string;
  name: string;
  status: DeviceStatus;
  zoneId: string;
  hasViolation: boolean;
  latestCompliance?: {
    id: string;
    timestamp: string;
    severity: string;
    statusId: string | null;
  } | null;
  zone: {
    id: string;
    name: string;
    location: {
      id: string;
      name: string;
    };
  };
}

export interface ZoneWithDevices {
  id: string;
  name: string;
  devices: DeviceWithCompliance[];
}

interface UseZoneDevicesWithComplianceResult {
  zones: ZoneWithDevices[];
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export const useZoneDevicesWithCompliance = (
  teamSlug: string | undefined, 
  locationId: string | null,
  zoneId: string | null
): UseZoneDevicesWithComplianceResult => {
  const [zones, setZones] = useState<ZoneWithDevices[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchDevices = async () => {
    if (!teamSlug) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);

      // Use 'all' for fetching all zones, or the specific zoneId
      const zoneParam = zoneId || 'all';
      // Add locationId to query params if provided
      const locationParam = locationId ? `&locationId=${locationId}` : '';
      
      const response = await fetch(`/api/teams/${teamSlug}/zones/${zoneParam}/devices-with-compliance?${locationParam}`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to fetch devices');
      }

      const data = await response.json();
      setZones(data.data || []);
    } catch (err) {
      console.error('Error fetching devices with compliance:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch devices');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDevices();
  }, [teamSlug, locationId, zoneId]);

  return {
    zones,
    isLoading,
    error,
    refetch: fetchDevices
  };
};

export default useZoneDevicesWithCompliance;
