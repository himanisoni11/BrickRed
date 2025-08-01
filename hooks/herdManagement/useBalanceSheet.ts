import useSWR from 'swr';
import { useState } from 'react';

export interface BalanceSheetEntry {
  id: string;
  teamId: string;
  type: string;
  name: string;
  value: number;
  description?: string;
  date: string;
}

export function useBalanceSheet(teamSlug: string) {
  const [offset, setOffset] = useState(0);
  const [limit, setLimit] = useState(10);

  const fetcher = async (url: string) => {
    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error?.message || 'Failed to fetch');
    return data;
  };

  const { data, error, isLoading, mutate } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/financial/balance-sheet?offset=${offset}&limit=${limit}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  const entries = data?.entries || [];
  const meta = data?.meta || { total: 0, limit, offset };

  // CRUD handlers (implement as needed)
  const createEntry = async (entry: Partial<BalanceSheetEntry>) => {
    // ...implement...
    await mutate();
  };
  const updateEntry = async (id: string, entry: Partial<BalanceSheetEntry>) => {
    // ...implement...
    await mutate();
  };
  const deleteEntry = async (id: string) => {
    // ...implement...
    await mutate();
  };

  const onPageChange = (page: number) => {
    setOffset((page - 1) * limit);
  };
  const onLimitChange = (newLimit: number) => {
    setLimit(newLimit);
    setOffset(0);
  };

  return {
    entries,
    isLoading,
    isError: !!error,
    error,
    createEntry,
    updateEntry,
    deleteEntry,
    meta,
    onPageChange,
    onLimitChange,
  };
}