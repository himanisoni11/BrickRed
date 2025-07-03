import useSWR from 'swr';

export function useWeightRecords(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/weightrecord` : null,
    fetcher
  );

  const createWeightRecord = async (record: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/weightrecord`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    mutate();
  };

  const updateWeightRecord = async (record: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/weightrecord`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    mutate();
  };

  const deleteWeightRecord = async (id: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/weightrecord`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    mutate();
  };

  return {
    weightRecords: data,
    isLoading,
    isError: !!error,
    createWeightRecord,
    updateWeightRecord,
    deleteWeightRecord,
    mutate
  };
}
