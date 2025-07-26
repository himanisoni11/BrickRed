import useSWR from 'swr';

export function useAnalytics(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url)
      .then((res) => res.json())
      .then((res) => res.data);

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
}