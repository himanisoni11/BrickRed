import { useState } from 'react';

export function useCreateAssetValuationEntries(teamSlug: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const uploadEntries = async (rows: any[], fileName?: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/teams/${teamSlug}/manage/financial/asset-valuation`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries: rows, fileName }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message || 'Upload failed');
      setLoading(false);
      return data;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  };

  return { uploadEntries, loading, error };
}
