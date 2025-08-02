import { useState } from 'react';

export function useExportBalanceSheet(teamSlug: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const exportSheet = async (sheetId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/teams/${teamSlug}/manage/financial/balance-sheets/${sheetId}/export`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Export failed');
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '') 
        : 'balance_sheet_export.csv';

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setLoading(false);
      return true;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  };

  return { exportSheet, loading, error };
}

export function useExportAssetValuationSheet(teamSlug: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<any>(null);

  const exportSheet = async (sheetId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/teams/${teamSlug}/manage/financial/asset-valuation-sheets/${sheetId}/export`);
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Export failed');
      }

      // Get the filename from the response headers
      const contentDisposition = response.headers.get('content-disposition');
      const filename = contentDisposition 
        ? contentDisposition.split('filename=')[1]?.replace(/"/g, '') 
        : 'asset_valuation_export.csv';

      // Create blob and download
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      setLoading(false);
      return true;
    } catch (err: any) {
      setError(err);
      setLoading(false);
      throw err;
    }
  };

  return { exportSheet, loading, error };
}
