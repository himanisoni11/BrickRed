import React, { useState } from 'react';
import { useRouter } from 'next/router';
import PageHeader from 'components/shared/PageHeader';
import BalanceSheetTable from 'components/financial/BalanceSheetTable';
import { Loading } from 'components/shared';
import CurrencySelector from '@/components/financial/CurrencySelector';
import { useFinancial } from 'hooks/herdManagement/financial/useFinancial';
import AssetValuationTable from '@/components/financial/AssetValuationTable';
import UploadSheet from '@/components/financial/UploadSheet';
import { useCreateBalanceSheetEntries } from 'hooks/herdManagement/financial/useCreateBalanceSheetEntires';
import { useCreateAssetValuationEntries } from 'hooks/herdManagement/financial/useCreateAssetValuationEntries';

export default function FinancialPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // State for currency selection
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error' | 'loading'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string>('');

  // Use financial hook for error/loading handling
  const { isLoading, isError, error } = useFinancial(slug);

  const { uploadEntries: uploadBalanceSheet, loading: loadingBalanceSheet } = useCreateBalanceSheetEntries(slug);
  const { uploadEntries: uploadAssetValuation, loading: loadingAssetValuation } = useCreateAssetValuationEntries(slug);

  // Handler for uploaded CSV data
  const handleUpload = async (type: 'ASSET_VALUATION' | 'BALANCE_SHEET', rows: any[]) => {
    setUploadStatus('loading');
    setUploadMessage('');
    try {
      if (type === 'BALANCE_SHEET') {
        await uploadBalanceSheet(rows);
      } else {
        await uploadAssetValuation(rows);
      }
      setUploadStatus('success');
      setUploadMessage('Upload successful!');
      // Optionally, trigger table refresh here (e.g., mutate SWR)
    } catch (err: any) {
      setUploadStatus('error');
      setUploadMessage(err?.message || 'Upload failed');
      console.error('Upload failed:', err);
      throw err; // <-- Ensure error is thrown so child can catch it
    }
    setTimeout(() => setUploadStatus('idle'), 3000); // Hide message after 3s
  };

  if (isLoading) return <Loading />;
  if (isError)
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
        Error loading financial data: {error?.message || 'Unknown error'}
      </div>
    );

  return (
    <div className="bg-backgroundColor h-full py-5 px-4 lg:px-8">
      {/* Header spanning full width */}
      <PageHeader title="Financial Dashboard" backUrl={`/teams/${slug}/manage`}>
        <CurrencySelector
          selectedCurrency={selectedCurrency}
          onCurrencyChange={setSelectedCurrency}
        />
      </PageHeader>
      <div className="flex flex-row justify-end gap-8 mt-6">
        {/* Left column: UploadSheet */}
        <div className="w-1/3 min-w-[280px] bg-surfaceColor border-borderColor border rounded-2xl">
          <UploadSheet onUpload={handleUpload} />
          {uploadStatus !== 'idle' && (
            <div
              className={`mt-4 px-4 py-2 rounded text-sm font-semibold ${
                uploadStatus === 'success'
                  ? 'bg-green-50 text-green-700 border border-green-200'
                  : uploadStatus === 'error'
                  ? 'bg-red-50 text-red-700 border border-red-200'
                  : 'bg-blue-50 text-blue-700 border border-blue-200'
              }`}
            >
              {uploadMessage}
            </div>
          )}
        </div>
        {/* Right column: Tables */}
        <div className="w-2/3 min-w-0 flex flex-col gap-12">
          <BalanceSheetTable teamSlug={slug} />
          <AssetValuationTable teamSlug={slug} />
        </div>
      </div>
    </div>
  );
}