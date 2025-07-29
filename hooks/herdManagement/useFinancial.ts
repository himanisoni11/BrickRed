import useSWR from 'swr';

export function useFinancial(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url)
      .then((res) => res.json())
      .then((res) => res.data?.financial || res.data); // Support both {data: financial} and {data: {financial}}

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
