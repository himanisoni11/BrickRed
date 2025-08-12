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

  // Handler for export report button
  const handleExportReport = () => {
    alert('Export Report clicked!');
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
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        <PageHeader title="Financial Dashboard" backUrl={`/teams/${slug}/manage`}>
          <CurrencySelector
            selectedCurrency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
          />
        </PageHeader>
        <div className="flex-1 hidden sm:block" />
        <button
          className="flex items-center justify-center gap-2 text-headerColor text-sm font-medium transition w-full sm:w-[182px] h-12 sm:h-[50px] border border-gray-300 rounded-lg bg-white mt-2 sm:mt-0"
          style={{
            opacity: 1,
            background: '#fff',
            transition: 'border 0.3s ease-out, border-radius 0.3s ease-out',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.border = '1px solid #D5D5D5';
            e.currentTarget.style.borderRadius = '10px';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.border = '1px solid #D5D5D5';
            e.currentTarget.style.borderRadius = '10px';
          }}
          onClick={handleExportReport}
        >
          {/* Use the same icon as dashboard */}
          <svg
            style={{
              width: '15px',
              height: '16px',
              color: '#707070',
              opacity: 1,
              transition: 'color 0.3s ease-out, opacity 0.3s ease-out',
            }}
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 16v-8m0 8l-4-4m4 4l4-4m-8 8h8a2 2 0 002-2v-4a2 2 0 00-2-2H6a2 2 0 00-2 2v4a2 2 0 002 2z" />
          </svg>
          <span
            style={{
              fontFamily: 'Poppins, sans-serif',
              fontWeight: 400,
              fontSize: '15px',
              lineHeight: '23px',
              textAlign: 'right',
              letterSpacing: '0px',
              color: '#000',
              opacity: 0.71,
              display: 'inline-block',
              minWidth: '99px',
            }}
          >
            Export Report
          </span>
        </button>
      </div>
      <div className="flex flex-col lg:flex-row justify-end gap-8 mt-6">
        {/* Left column: UploadSheet */}
        <div className="w-full lg:w-1/3 min-w-[280px] bg-surfaceColor border-borderColor border rounded-2xl">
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
        <div className="w-full lg:w-2/3 min-w-0 flex flex-col gap-12">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <BalanceSheetTable teamSlug={slug} />
          </div>
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <AssetValuationTable teamSlug={slug} />
          </div>
        </div>
      </div>
    </div>
  );
}