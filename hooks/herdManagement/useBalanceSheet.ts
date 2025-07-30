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
  createdAt: string;
  updatedAt: string;
}

export function useBalanceSheet(teamSlug: string) {
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);

  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data?.entries || res.data);

  const { data = [], error, isLoading, mutate } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/balance-sheet?limit=${limit}&offset=${offset}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  // Pagination meta
  const total = Array.isArray(data) ? data.length : 0;
  const pagedEntries = Array.isArray(data) ? data.slice(offset, offset + limit) : [];

  // Mutations
  const createEntry = async (entry: Partial<BalanceSheetEntry>) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/balance-sheet`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
    if (!res.ok) throw new Error('Failed to create entry');
    mutate();
    return res.json();
  };

  const updateEntry = async (id: string, update: Partial<BalanceSheetEntry>) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/balance-sheet`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...update })
    });
    if (!res.ok) throw new Error('Failed to update entry');
    mutate();
    return res.json();
  };

  const deleteEntry = async (id: string) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/balance-sheet`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (!res.ok) throw new Error('Failed to delete entry');
    mutate();
  };

  const isError = !!error;

  const meta = {
    total,
    limit,
    offset,
  };

  const onPageChange = (page: number) => setOffset((page - 1) * limit);
  const onLimitChange = (newLimit: number) => { setLimit(newLimit); setOffset(0); };

  return {
    entries: pagedEntries,
    isLoading,
    isError,
    error,
    createEntry,
    updateEntry,
    deleteEntry,
    meta,           // { total, limit, offset }
    onPageChange,   // (page: number) => void
    onLimitChange,  // (limit: number) => void
  };
}
