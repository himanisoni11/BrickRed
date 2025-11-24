import useSWR from 'swr';

export function useAnalytics(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url)
      .then((res) => res.json())
      .then((res) => res.data?.analytics || res.data); // Support both {data: analytics} and {data: {analytics}}

  const { data, error, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/analytics` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  );

  return {
    analytics: data,
    isLoading,
    isError: !!error,
  };
}

export interface AnalyticsData {
  breeding: {
    total: number;
    confirmedPregnancies: number;
  };
  health: {
    total: number;
    vaccinations: number;
    treatmentCount: number;
    healthScore: number;
  };
  weights: {
    birthWeight: number;
    weaningWeight: number;
    yearlingWeight: number;
  };
  events: {
    total: number;
    health: number;
    breeding: number;
    movement: number;
    other: number;
  };
  medications: {
    total: number;
    inStock: number;
    lowStock: number;
    outOfStock: number;
    expired: number;
  };
  overview?: {
    totalHerds?: number;
    totalAnimals?: number;
    activeAnimals?: number;
    femaleAnimals?: number;
    maleAnimals?: number;
    totalPastures?: number;
  };
  pastures?: {
    averageUtilization?: number;
    totalCapacity?: number;
    locations?: Array<{
      id: string;
      name: string;
      latitude: number;
      longitude: number;
      currentCapacity: number;
      maxCapacity: number;
      animalCount: number;
      utilizationPercentage: number;
      status: 'optimal' | 'overgrazed' | 'underused';
    }>;
  };
}