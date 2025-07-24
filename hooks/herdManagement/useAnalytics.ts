import useSWR from 'swr';

export interface AnalyticsData {
  overview: {
    totalAnimals: number;
    activeAnimals: number;
    totalPastures: number;
    averageWeight: number;
    monthlyRevenue: number;
    monthlyCosts: number;
    monthlyProfit: number;
  };
  financial: {
    monthlyRevenue: number;
    monthlyCosts: number;
    monthlyProfit: number;
    yearlyRevenue: number;
    yearlyCosts: number;
    yearlyProfit: number;
    trends: Array<{
      month: string;
      purchases: number;
      sales: number;
      births: number;
      treatments: number;
      revenue: number;
      costs: number;
    }>;
  };
  pastures: {
    analytics: Array<{
      id: string;
      name: string;
      currentAnimals: number;
      maxCapacity: number;
      utilizationRate: number;
      sizeAcres: number;
    }>;
    totalCapacity: number;
    averageUtilization: number;
  };
  health: {
    vaccinationCount: number;
    treatmentCount: number;
    healthScore: number;
  };
  demographics: {
    breedDistribution: Record<string, number>;
    ageDistribution: {
      calves: number;
      yearlings: number;
      adults: number;
    };
    sexDistribution: {
      male: number;
      female: number;
    };
  };
}

export function useAnalytics(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`API error: ${res.status}`);
        }
        return res.json();
      })
      .then((res) => res.data || res);

  const { data, error, mutate, isLoading } = useSWR<AnalyticsData>(
    teamSlug ? `/api/teams/${teamSlug}/manage/analytics` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 60000, // Cache for 1 minute like useDashboardStats
    }
  );

  return {
    analytics: data,
    isLoading,
    isError: !!error,
    error,
    mutate,
  };
}

