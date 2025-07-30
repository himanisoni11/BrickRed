import useSWR from 'swr';
import { useState } from 'react';

export interface AssetValuationEntry {
  id: string;
  assetType: string;
  value: number;
  source?: string;
  date: string;
  // ...other fields...
}

export function useAssetValuation(teamSlug: string) {
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);

  const fetcher = (url: string) =>
    fetch(url).then(res => res.json()).then(res => res.data?.entries || res.data);

  const { data = [], error, isLoading, mutate } = useSWR(
    teamSlug ? `/api/teams/${teamSlug}/manage/asset-valuation?limit=${limit}&offset=${offset}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  // Pagination meta
  const total = Array.isArray(data) ? data.length : 0;
  const pagedEntries = Array.isArray(data) ? data.slice(offset, offset + limit) : [];

  // CRUD stubs (replace with real API calls)
  const createEntry = async (entry: Partial<AssetValuationEntry>) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/asset-valuation`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(entry)
    });
    if (!res.ok) throw new Error('Failed to create entry');
    mutate();
    return res.json();
  };

  const updateEntry = async (id: string, update: Partial<AssetValuationEntry>) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/asset-valuation`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...update })
    });
    if (!res.ok) throw new Error('Failed to update entry');
    mutate();
    return res.json();
  };

  const deleteEntry = async (id: string) => {
    const res = await fetch(`/api/teams/${teamSlug}/manage/asset-valuation`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    });
    if (!res.ok) throw new Error('Failed to delete entry');
    mutate();
  };

  const onPageChange = (page: number) => setOffset((page - 1) * limit);
  const onLimitChange = (newLimit: number) => { setLimit(newLimit); setOffset(0); };

  return {
    entries: pagedEntries,
    isLoading,
    isError: !!error,
    error,
    createEntry,
    updateEntry,
    deleteEntry,
    meta: { total, limit, offset },
    onPageChange,
    onLimitChange,
  };
}
