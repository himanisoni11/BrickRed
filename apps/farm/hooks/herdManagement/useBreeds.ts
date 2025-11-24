import useSWR from 'swr';

export function useBreeds(teamSlug: string) {
  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data);

  const { data, error, mutate, isLoading } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/breed` : null,
    fetcher
  );

  const createBreed = async (breed: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/breed`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(breed),
    });
    mutate();
  };

  const updateBreed = async (breed: any) => {
    await fetch(`/api/teams/${teamSlug}/manage/breed`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(breed),
    });
    mutate();
  };

  const deleteBreed = async (id: string) => {
    await fetch(`/api/teams/${teamSlug}/manage/breed`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id }),
    });
    mutate();
  };

  return {
    breeds: data,
    isLoading,
    isError: !!error,
    createBreed,
    updateBreed,
    deleteBreed,
    mutate
  };
}
