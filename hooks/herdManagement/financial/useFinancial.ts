import useSWR from 'swr';

export function useFinancial(teamSlug: string) {
  const fetcher = async (url: string) => {
    const res = await fetch(url);
    const contentType = res.headers.get('content-type');
    let data;
    if (contentType && contentType.includes('application/json')) {
      data = await res.json();
    } else {
      data = await res.text();
    }
    if (!res.ok) {
      // If JSON, try to get error message, else use text
      if (typeof data === 'object' && data.error?.message) {
        throw new Error(data.error.message);
      } else {
        throw new Error(typeof data === 'string' ? data : 'Unknown error');
      }
    }
    // If JSON, return expected data, else throw error
    if (typeof data === 'object') {
      return data?.data?.financial || data?.data || data;
    } else {
      throw new Error(data);
    }
  };

  const { data, error, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/financial` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  );

  return {
    financial: data,
    isLoading,
    isError: !!error,
    error,
  };
}

export interface FinancialData {
  overview: {
    totalAnimals: number;
    activeAnimals: number;
    totalPastures: number;
    averageWeight: number;
    monthlyRevenue: number;
    monthlyCosts: number;
    monthlyProfit: number;
    averageUtilization?: number; // Add this field to fix the type error
  };
  financial: {
    monthlyRevenue: number;
    monthlyCosts: number;
    monthlyProfit: number;
    trends: Array<{
      month: string;
      revenue: number;
      costs: number;
      purchases: number;
      sales: number;
      births: number;
      treatments: number;
    }>;
  };
  pastures: {
    averageUtilization: number;
    totalCapacity: number;
    analytics: Array<{
      id: string;
      name: string;
      currentAnimals: number;
      maxCapacity: number;
      utilizationRate: number;
      sizeAcres: number;
    }>;
  };
}
