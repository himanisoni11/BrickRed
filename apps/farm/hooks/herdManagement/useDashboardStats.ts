import useSWR from 'swr';

export function useDashboardStats(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/dashboard-stats` : null,
    fetcher,
    {
      revalidateOnFocus: false, // Prevent unnecessary reloads
      dedupingInterval: 60000, // Cache for 1 minute
    }
  );

  return {
    stats: data,
    isLoading,
    isError: !!error
  };
}
