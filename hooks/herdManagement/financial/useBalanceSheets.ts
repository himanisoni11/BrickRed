import useSWR from 'swr';
import { useState } from 'react';

interface BalanceSheet {
  id: string;
  name: string;
  fileName: string | null;
  uploadedAt: string;
  _count: {
    entries: number;
  };
}

export function useBalanceSheets(teamSlug: string) {
  const fetcher = async (url: string) => {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error?.message || 'Failed to fetch balance sheets');
    }
    return data;
  };

  const { data, error, isLoading, mutate } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/financial/balance-sheets` : null,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  );

  return {
    sheets: data?.sheets || [],
    meta: data?.meta,
    isLoading,
    isError: !!error,
    error,
    mutate,
  };
}

export function useDeleteBalanceSheet(teamSlug: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const deleteSheet = async (sheetId: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/teams/${teamSlug}/manage/financial/balance-sheets?sheetId=${sheetId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Delete failed');
      setLoading(false);
      return data;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  };

  return { deleteSheet, loading, error };
}
