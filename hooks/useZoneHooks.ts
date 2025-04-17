import { useState } from 'react';
import { defaultHeaders } from '@/lib/common';

interface Zone {
  id: string;
  name: string;
  description?: string;
  locationId: string;
  createdAt: string;
  updatedAt: string;
  devices?: any[];
}

interface UseZoneManagementReturn {
  fetchZones: () => Promise<Zone[]>;
  createZone: (
    zoneData: Omit<Zone, 'id' | 'createdAt' | 'updatedAt'>
  ) => Promise<Zone>;
  updateZone: (zoneId: string, zoneData: Partial<Zone>) => Promise<Zone>;
  deleteZone: (zoneId: string) => Promise<boolean>;
  isLoading: boolean;
  error: Error | null;
}

export const useZoneManagement = (
  teamSlug: string,
  locationId: string
): UseZoneManagementReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchZones = async (): Promise<Zone[]> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/locations/${locationId}/zones`,
        {
          headers: defaultHeaders,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch zones');
      }

      const zones = await response.json();
      return zones;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch zones'));
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const createZone = async (
    zoneData: Omit<Zone, 'id' | 'createdAt' | 'updatedAt'>
  ): Promise<Zone> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/locations/${locationId}/zones`,
        {
          method: 'POST',
          headers: {
            ...defaultHeaders,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(zoneData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to create zone');
      }

      const newZone = await response.json();
      return newZone;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to create zone'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const updateZone = async (
    zoneId: string,
    zoneData: Partial<Zone>
  ): Promise<Zone> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/locations/${locationId}/zones/${zoneId}`,
        {
          method: 'PUT',
          headers: {
            ...defaultHeaders,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(zoneData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update zone');
      }

      const updatedZone = await response.json();
      return updatedZone;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update zone'));
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteZone = async (zoneId: string): Promise<boolean> => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/locations/${locationId}/zones/${zoneId}`,
        {
          method: 'DELETE',
          headers: defaultHeaders,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete zone');
      }

      return true;
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to delete zone'));
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    fetchZones,
    createZone,
    updateZone,
    deleteZone,
    isLoading,
    error,
  };
};

export const useZones = (teamSlug: string, locationId: string) => {
  const [zones, setZones] = useState<Zone[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchZones = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/locations/${locationId}/zones`,
        {
          headers: defaultHeaders,
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch zones');
      }

      const data = await response.json();
      setZones(data);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to fetch zones'));
    } finally {
      setIsLoading(false);
    }
  };

  return {
    zones,
    setZones,
    isLoading,
    error,
    fetchZones,
  };
};
