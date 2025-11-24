import useSWR from 'swr';
import fetcher from '../lib/fetcher';
import type { ComplianceData, ComplianceCountResponse } from '../types/compliance';

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

/**
 * Hook to fetch compliance data for a team
 * @param teamSlug The team slug to fetch data for
 * @param date Optional date parameter to fetch data for a specific date
 * @param dateRange Optional date range parameter to fetch data for a date range
 */
export function useComplianceData(
  teamSlug: string | undefined,
  date?: Date,
  dateRange?: DateRange
) {
  // Build query parameters
  const params = new URLSearchParams();
  
  if (dateRange) {
    params.append('startDate', dateRange.startDate.toISOString().split('T')[0]);
    params.append('endDate', dateRange.endDate.toISOString().split('T')[0]);
  } else if (date) {
    params.append('date', date.toISOString().split('T')[0]);
  }
  
  const queryString = params.toString();
  const url = teamSlug 
    ? `/api/teams/${teamSlug}/compliance-data${queryString ? `?${queryString}` : ''}`
    : null;
  
  const {
    data,
    error,
    isLoading,
  } = useSWR<ComplianceData>(
    url,
    fetcher,
    { 
      refreshInterval: 60000,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 30000,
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
 * @param dateRange Optional date range parameter to fetch data for a date range
 */
export function useComplianceTotalCount(
  teamSlug: string | undefined, 
  date?: Date,
  dateRange?: DateRange
) {
  // Build query parameters
  const params = new URLSearchParams();
  
  if (dateRange) {
    params.append('startDate', dateRange.startDate.toISOString().split('T')[0]);
    params.append('endDate', dateRange.endDate.toISOString().split('T')[0]);
  } else if (date) {
    params.append('date', date.toISOString().split('T')[0]);
  }
  
  const queryString = params.toString();
  const url = teamSlug 
    ? `/api/teams/${teamSlug}/compliance-count${queryString ? `?${queryString}` : ''}`
    : null;
  
  const { data, error, isLoading } = useSWR<ComplianceCountResponse>(
    url,
    fetcher,
    { 
      refreshInterval: 60000,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 30000,
    }
  );

  return {
    data: data || { count: 0 },
    isLoading,
    error,
  };
}