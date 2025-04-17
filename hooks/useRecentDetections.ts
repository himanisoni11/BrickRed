import useSWR from 'swr';
import fetcher from '@/lib/fetcher';

export interface Detection {
  id: string;
  timestamp: Date;
  timeAgo: string;
  zone: string;
  camera: string;
  eventType: string;
  severity: 'high' | 'medium' | 'low' | 'none';
  personId: string;
}

interface UseRecentDetectionsOptions {
  sortBy?: 'time' | 'zone' | 'camera' | 'eventType' | 'severity';
  sortOrder?: 'asc' | 'desc';
  limit?: number;
  camera?: string;
}

/**
 * Hook to fetch recent PPE compliance detections for a team
 * @param teamSlug The team slug to fetch detections for
 * @param options Optional configuration options
 */
export function useRecentDetections(
  teamSlug: string | undefined,
  options: UseRecentDetectionsOptions = {}
) {
  const { sortBy = 'time', sortOrder = 'desc', limit = 50, camera } = options;

  const cameraParam = camera ? `&camera=${encodeURIComponent(camera)}` : '';

  const { data, error, isLoading, mutate } = useSWR<Detection[]>(
    teamSlug
      ? `/api/teams/${teamSlug}/detections?sortBy=${sortBy}&order=${sortOrder}&limit=${limit}${cameraParam}`
      : null,
    fetcher,
    { refreshInterval: 10000 } // refresh every 10 seconds
  );

  return {
    data,
    isLoading,
    error,
    mutate,
  };
}
