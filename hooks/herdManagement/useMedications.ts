import useSWR from 'swr';

export function useMedications(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/medication` : null,
    fetcher
  );

  const createMedication = async (med: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/medication`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(med),
    }); 
    mutate();
  };

  const updateMedication = async (med: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/medication`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(med),
    });
    mutate();
  };

  const deleteMedication = async (id: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/medication`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    mutate();
  };

  return {
    medications: data,
    isLoading,
    isError: !!error,
    createMedication,
    updateMedication,
    deleteMedication,
    mutate
  };
}
