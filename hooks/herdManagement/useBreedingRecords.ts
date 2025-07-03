import useSWR from 'swr';

export function useBreedingRecords(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/breedingrecord` : null,
    fetcher
  );

  const createBreedingRecord = async (record: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/breedingrecord`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    mutate();
  };

  const updateBreedingRecord = async (record: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/breedingrecord`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    mutate();
  };

  const deleteBreedingRecord = async (id: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/breedingrecord`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    mutate();
  };

  return {
    breedingRecords: data,
    isLoading,
    isError: !!error,
    createBreedingRecord,
    updateBreedingRecord,
    deleteBreedingRecord,
    mutate
  };
}
