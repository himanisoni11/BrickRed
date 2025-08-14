import useSWR from 'swr';
import fetcher from '@/lib/fetcher';
import type { ComplianceData, ComplianceCountResponse } from '../types/compliance';

/**
 * Hook to fetch compliance data for a team
 * @param teamSlug The team slug to fetch data for
 * @param date Optional date parameter to fetch data for a specific date
 */
export function useComplianceData(
  teamSlug: string | undefined,
  date?: Date
) {
  // Format the date as an ISO string and use proper query parameter format with ?
  const dateParam = date ? `?date=${date.toISOString().split('T')[0]}` : '';
  
  const {
    data,
    error,
    isLoading,
  } = useSWR<ComplianceData>(
    teamSlug ? `/api/teams/${teamSlug}/compliance-data${dateParam}` : null,
    fetcher,
    { 
      refreshInterval: 60000, // refresh every minute
      revalidateOnFocus: false, // Don't revalidate when window gains focus
      revalidateOnReconnect: false, // Don't revalidate when reconnecting
      dedupingInterval: 30000, // Dedupe requests within 30 seconds
    }
  );

  return {
    data,
    isLoading,
    error,
  };
}

/**
 * Hook to fetch the total number of PPE compliances for a team
 * @param teamSlug The team slug to fetch data for
 * @param date Date parameter to fetch data for a specific date
 */
export function useComplianceTotalCount(
  teamSlug: string | undefined, 
  date: Date
) {
  // Format the date as an ISO string and use proper query parameter format with ?
  const dateParam = date ? `?date=${date.toISOString().split('T')[0]}` : '';
  
  const { data, error, isLoading } = useSWR<ComplianceCountResponse>(
    teamSlug ? `/api/teams/${teamSlug}/compliance-count${dateParam}` : null,
    fetcher,
    { 
      refreshInterval: 60000, // refresh every minute
      revalidateOnFocus: false, // Don't revalidate when window gains focus
      revalidateOnReconnect: false, // Don't revalidate when reconnecting
      dedupingInterval: 30000, // Dedupe requests within 30 seconds
    }
  );

  return {
    data: data || { count: 0 }, // Ensure we always return a count
    isLoading,
    error,
  };
}