import useSWR from 'swr';

export function useHealthRecords(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/healthrecord` : null,
    fetcher
  );

  const createHealthRecord = async (record: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/healthrecord`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    mutate();
  };

  const updateHealthRecord = async (record: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/healthrecord`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    mutate();
  };

  const deleteHealthRecord = async (id: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/healthrecord`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    mutate();
  };

  return {
    healthRecords: data,
    isLoading,
    isError: !!error,
    createHealthRecord,
    updateHealthRecord,
    deleteHealthRecord,
    mutate
  };
}
