import useSWR from 'swr';
import fetcher from '@/lib/fetcher';

export interface Alert {
  id: string;
  workerId: string;
  timestamp: Date;
  zone: string;
  location: string;
  violations: string[];
}

export interface ViolationStats {
  [key: string]: number;
}

interface AlertsResponse {
  alerts: Alert[];
  total: number;
  limit: number;
  offset: number;
  stats: ViolationStats;
}

/**
 * Hook to fetch alerts for a team
 * @param teamSlug The team slug to fetch alerts for
 * @param limit Number of alerts to fetch
 * @param offset Pagination offset
 */
export function useAlerts(
  teamSlug: string | undefined,
  limit: number = 10,
  offset: number = 0
) {
  const { data, error, isLoading, mutate } = useSWR<AlertsResponse>(
    teamSlug
      ? `/api/teams/${teamSlug}/alerts?limit=${limit}&offset=${offset}`
      : null,
    fetcher,
    { refreshInterval: 30000 } // refresh every 30 seconds
  );

  return {
    alerts: data?.alerts || [],
    stats: data?.stats || {},
    total: data?.total || 0,
    limit: data?.limit || limit,
    offset: data?.offset || offset,
    isLoading,
    error,
    mutate,
  };
}

/**
 * Hook to resolve an alert
 * @param teamSlug The team slug to resolve an alert for
 */
export function useResolveAlert(teamSlug: string | undefined) {
  const resolveAlert = async (alertId: string) => {
    if (!teamSlug) {
      console.error('Cannot resolve alert without team slug');
      return false;
    }

    try {
      const response = await fetch(
        `/api/teams/${teamSlug}/alerts/${alertId}/resolve`,
        {
          method: 'POST',
        }
      );

      if (!response.ok) {
        const error = await response.json();
        console.error('Error resolving alert:', error);
        return false;
      }

      console.log(`Alert ${alertId} resolved successfully`);
      return true;
    } catch (error) {
      console.error('Failed to resolve alert:', error);
      return false;
    }
  };

  return resolveAlert;
}
