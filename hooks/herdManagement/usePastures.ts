import useSWR from 'swr';

export function usePastures(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/pasture` : null,
    fetcher
  );

  const createPasture = async (pasture: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pasture),
    });
    mutate();
  };

  const updatePasture = async (pasture: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(pasture),
    });
    mutate();
  };

  const deletePasture = async (id: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/pasture`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    mutate();
  };

  return {
    pastures: data,
    isLoading,
    isError: !!error,
    createPasture,
    updatePasture,
    deletePasture,
    mutate
  };
}
