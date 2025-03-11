import useSWR from 'swr';
import { License } from 'types/license';

// Assuming fetcher is defined in this location, if not, adjust the path
const fetcher = (url: string) => fetch(url).then(res => res.json());

export const useLicenses = (teamSlug: string) => {
  const { data, error, mutate } = useSWR<License[]>(
    teamSlug ? `/api/teams/${teamSlug}/licenses` : null,
    fetcher
  );

  return {
    licenses: data,
    isLoading: !error && !data,
    isError: error,
    mutate,
  };
};
