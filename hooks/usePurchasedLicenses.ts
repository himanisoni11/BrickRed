import fetcher from '@/lib/fetcher';
import useSWR from 'swr';
import { PurchasedLicense } from 'types/license';

interface PurchasedLicensesResponse {
  data: PurchasedLicense[];
}

export const usePurchasedLicenses = (teamSlug: string) => {
  const { data, error, mutate } = useSWR<PurchasedLicensesResponse>(
    teamSlug ? `/api/teams/${teamSlug}/purchasedLicenses` : null,
    fetcher
  );

  return {
    purchasedLicenses: data?.data,
    isLoading: !error && !data,
    isError: error,
    mutate,
  };
};
