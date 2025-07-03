import useSWR from 'swr';

export function useHerds(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/herd` : null,
    fetcher
  );

  const createHerd = async (herd: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/herd`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(herd),
    });
    mutate();
  };

  const updateHerd = async (herd: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/herd`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(herd),
    });
    mutate();
  };

  const deleteHerd = async (id: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/herd`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    mutate();
  };

  return {
    herds: data,
    isLoading,
    isError: !!error,
    createHerd,
    updateHerd,
    deleteHerd,
    mutate
  };
}
