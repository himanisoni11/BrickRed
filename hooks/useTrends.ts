import useSWR from 'swr';
import fetcher from '@/lib/fetcher';

export interface TrendDataPoint {
  week: string;
  date: string;
  [key: string]: string | number; // Allow dynamic PPE type keys
}

/**
 * Hook to fetch trend data for a team
 * @param teamSlug The team slug to fetch trends for
 * @param period The period to fetch trends for ('week' | 'month')
 * @param date Optional date parameter to fetch trends for a specific month
 */
export function useTrends(
  teamSlug: string | undefined,
  period: 'week' | 'month' = 'week',
  date?: Date
) {
  // Build query parameters
  const params = new URLSearchParams();
  params.append('period', period);
  if (date) {
    params.append('date', date.toISOString().split('T')[0]);
  }

  const { data, error, isLoading } = useSWR<TrendDataPoint[]>(
    teamSlug ? `/api/teams/${teamSlug}/trends?${params.toString()}` : null,
    fetcher,
    { 
      refreshInterval: 3600000, // refresh every hour
      revalidateOnFocus: false, // Don't revalidate when window gains focus
      revalidateOnReconnect: false, // Don't revalidate when reconnecting
      dedupingInterval: 60000, // Dedupe requests within 1 minute
    }
  );

  return {
    data,
    isLoading,
    error,
  };
}
