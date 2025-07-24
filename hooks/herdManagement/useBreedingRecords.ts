import useSWR from 'swr';

export function useBreedingRecords(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/breedingrecord` : null,
    fetcher
  );

  const createBreedingRecord = async (record: any) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/breedingrecord`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || 'Failed to create breeding record');
    }
    
    // The API now handles animal event creation for both cow and sire
    await res.json();
    mutate();
  };

  const updateBreedingRecord = async (record: any) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/breedingrecord`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || 'Failed to update breeding record');
    }
    
    // The API now handles animal event updates for both cow and sire
    await res.json();
    mutate();
  };

  const deleteBreedingRecord = async (id: string) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/breedingrecord`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    
    if (!res.ok) {
      const errorData = await res.json();
      throw new Error(errorData.error?.message || 'Failed to delete breeding record');
    }
    
    // The API now handles animal event deletion for both cow and sire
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
      