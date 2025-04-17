import useSWR from 'swr';
import fetcher from '@/lib/fetcher';

// Interfaces for API responses
export interface ComplianceData {
  overall: number;
  hardHat: number;
  vest: number;
  safetyGlasses: number;
}

export interface Alert {
  id: number;
  type: string;
  message?: string;
  location: string;
  user: string;
  time: string;
  severity: 'low' | 'medium' | 'high';
  resolved?: boolean;
}

export interface TrendDataPoint {
  week: string;
  date: string;
  helmet: number;
  vest: number;
  gloves: number;
}

export interface SystemStatus {
  cctv: {
    status: 'connected' | 'optimal';
    cameras: number;
    latency: number;
  };
  accessControl: {
    status: 'connected' | 'optimal';
    entryPoints: number;
  };
  workforce: {
    status: 'connected' | 'optimal';
    workers: number;
  };
  database: {
    status: 'connected' | 'optimal';
    lastSync: string;
  };
  aiEngine: {
    status: 'connected' | 'optimal';
    fps: number;
    accuracy: number;
  };
}

/**
 * Hook to fetch compliance data
 */
export const useComplianceData = (teamSlug: string | undefined) => {
  const { data, error, isLoading } = useSWR<ComplianceData>(
    teamSlug ? `/api/teams/${teamSlug}/compliance-data` : null,
    fetcher,
    { refreshInterval: 60000 } // refresh every minute
  );

  // Log data to console without modifying UI
  React.useEffect(() => {
    if (data) {
      console.log('Compliance Data from API:', data);
    }
    if (error) {
      console.error('Compliance Data Error:', error);
    }
  }, [data, error]);

  return {
    data,
    isLoading,
    error,
  };
};

/**
 * Hook to fetch alerts
 */
export const useAlerts = (teamSlug: string | undefined) => {
  const { data, error, isLoading, mutate } = useSWR<Alert[]>(
    teamSlug ? `/api/teams/${teamSlug}/alerts` : null,
    fetcher,
    { refreshInterval: 30000 } // refresh every 30 seconds
  );

  // Log data to console without modifying UI
  React.useEffect(() => {
    if (data) {
      console.log('Alerts from API:', data);
    }
    if (error) {
      console.error('Alerts Error:', error);
    }
  }, [data, error]);

  return {
    data,
    isLoading,
    error,
    mutate,
  };
};

/**
 * Hook to resolve an alert
 */
export const useResolveAlert = (teamSlug: string | undefined) => {
  const resolveAlert = async (alertId: number) => {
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
};

/**
 * Hook to fetch trend data
 */
export const useTrends = (
  teamSlug: string | undefined,
  period: 'week' | 'month' = 'week'
) => {
  const { data, error, isLoading } = useSWR<TrendDataPoint[]>(
    teamSlug ? `/api/teams/${teamSlug}/trends?period=${period}` : null,
    fetcher,
    { refreshInterval: 3600000 } // refresh every hour
  );

  // Log data to console without modifying UI
  React.useEffect(() => {
    if (data) {
      console.log(`Trends Data (${period}) from API:`, data);
    }
    if (error) {
      console.error('Trends Data Error:', error);
    }
  }, [data, error, period]);

  return {
    data,
    isLoading,
    error,
  };
};

/**
 * Hook to fetch system status
 */
export const useSystemStatus = (teamSlug: string | undefined) => {
  const { data, error, isLoading } = useSWR<SystemStatus>(
    teamSlug ? `/api/teams/${teamSlug}/system-status` : null,
    fetcher,
    { refreshInterval: 60000 } // refresh every minute
  );

  // Log data to console without modifying UI
  React.useEffect(() => {
    if (data) {
      console.log('System Status from API:', data);
    }
    if (error) {
      console.error('System Status Error:', error);
    }
  }, [data, error]);

  return {
    data,
    isLoading,
    error,
  };
};

// Import React here so we can use useEffect in the hooks
import React from 'react';
