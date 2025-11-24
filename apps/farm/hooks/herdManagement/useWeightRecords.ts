import useSWR from 'swr';

export function useWeightRecords(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/weightrecord` : null,
    fetcher
  );

  const createWeightRecord = async (record: any) => {
    const response = await fetch(`/api/teams/${teamSlug}/manage/weightrecord`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to create weight record');
    }
    
    // The API now handles animal event creation
    await response.json();
    mutate();
  };

  const updateWeightRecord = async (record: any) => {
    const response = await fetch(`/api/teams/${teamSlug}/manage/weightrecord`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
    });
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to update weight record');
    }
    
    // The API now handles animal event updates
    await response.json();
    mutate();
  };

  const deleteWeightRecord = async (id: string) => {
    const response = await fetch(`/api/teams/${teamSlug}/manage/weightrecord`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || 'Failed to delete weight record');
    }
    
    // The API now handles animal event deletion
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
