import useSWR from 'swr';
import fetcher from '../lib/fetcher';

export interface TrendDataPoint {
  week: string;
  date: string;
  [key: string]: string | number; // Allow dynamic PPE type keys
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * Hook to fetch trend data for a team
 * @param teamSlug The team slug to fetch trends for
 * @param period The period to fetch trends for ('week' | 'month')
 * @param date Optional date parameter to fetch trends for a specific month
 * @param dateRange Optional date range parameter to fetch trends for a date range
 */
export function useTrends(
  teamSlug: string | undefined,
  period: 'week' | 'month' = 'week',
  date?: Date,
  dateRange?: DateRange
) {
  // Build query parameters
  const params = new URLSearchParams();
  params.append('period', period);
  
  if (dateRange) {
    params.append('startDate', dateRange.startDate.toISOString().split('T')[0]);
    params.append('endDate', dateRange.endDate.toISOString().split('T')[0]);
  } else if (date) {
    params.append('date', date.toISOString().split('T')[0]);
  }

  // Create the URL key - ensure it's always a string or null for SWR
  const urlKey = teamSlug ? `/api/teams/${teamSlug}/trends?${params.toString()}` : null;

  const { data, error, isLoading } = useSWR<TrendDataPoint[]>(
    urlKey,
    fetcher,
    { 
      refreshInterval: 3600000, // refresh every hour
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 60000,
      // Remove timeout as it's not a valid SWR option
      // For timeout handling, use AbortController in the fetcher instead
    }
  );

  return {
    data,
    isLoading,
    error,
  };
}
