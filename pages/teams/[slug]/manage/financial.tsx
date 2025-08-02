import React, { useState } from 'react';
import { useRouter } from 'next/router';
import PageHeader from 'components/shared/PageHeader';
import BalanceSheetTable from 'components/financial/BalanceSheetTable';
import { Loading } from 'components/shared';
import CurrencySelector from '@/components/financial/CurrencySelector';
import { useFinancial } from 'hooks/herdManagement/financial/useFinancial';
import AssetValuationTable from '@/components/financial/AssetValuationTable';
import UploadSheet from '@/components/financial/UploadSheet';
import SheetsView from '@/components/financial/SheetsView';
import { useCreateBalanceSheetEntries } from 'hooks/herdManagement/financial/useCreateBalanceSheetEntires';
import { useCreateAssetValuationEntries } from 'hooks/herdManagement/financial/useCreateAssetValuationEntries';
import { useFinancialPDFExport } from 'hooks/herdManagement/financial/useFinancialPDFExport';

export default function FinancialPage() {
  const { query } = useRouter();
  const slug = query.slug as string;

  // State for currency selection
  const [selectedCurrency, setSelectedCurrency] = useState('USD');
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error' | 'loading'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string>('');
  const [showSheetsView, setShowSheetsView] = useState(false);

  // Use financial hook for error/loading handling
  const { isLoading, isError, error } = useFinancial(slug);

  const { uploadEntries: uploadBalanceSheet, loading: loadingBalanceSheet } = useCreateBalanceSheetEntries(slug);
  const { uploadEntries: uploadAssetValuation, loading: loadingAssetValuation } = useCreateAssetValuationEntries(slug);
  
  // Use PDF export hook
  const { exportToPDF, exporting, error: pdfError, clearError, successMessage, clearSuccess } = useFinancialPDFExport({ teamSlug: slug });

  // Handler for uploaded CSV data
  const handleUpload = async (type: 'ASSET_VALUATION' | 'BALANCE_SHEET', rows: any[], fileName?: string) => {
    setUploadStatus('loading');
    setUploadMessage('');
    try {
      if (type === 'BALANCE_SHEET') {
        await uploadBalanceSheet(rows, fileName);
      } else {
        await uploadAssetValuation(rows, fileName);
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
    exportToPDF(selectedCurrency);
  };

  // Handler for toggling between upload and sheets view
  const handleToggleView = () => {
    setShowSheetsView(!showSheetsView);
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
      <div className="flex items-center gap-4 mb-4">
        <PageHeader title="Financial Dashboard" backUrl={`/teams/${slug}/manage`}>
          <CurrencySelector
            selectedCurrency={selectedCurrency}
            onCurrencyChange={setSelectedCurrency}
          />
        </PageHeader>
        <div className="flex-1" />
        <button
          className="flex items-center justify-center gap-2 text-headerColor text-sm font-medium transition"
          style={{
            width: '182px',
            height: '50px',
            border: '1px solid #D5D5D5',
            borderRadius: '10px',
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
          disabled={exporting}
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
            {exporting ? 'Exporting...' : 'Export Report'}
          </span>
        </button>
      </div>
      {/* Show PDF export error message if any */}
      {pdfError && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mb-4 flex items-center justify-between">
          <span>Error exporting PDF: {pdfError.message || 'Unknown error'}</span>
          <button 
            onClick={clearError}
            className="ml-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300"
          >
            ✕
          </button>
        </div>
      )}

      <div className="flex flex-row justify-end gap-8 mt-6">
        {/* Left column: UploadSheet or SheetsView */}
        <div className="w-1/3 min-w-[280px]">
          {showSheetsView ? (
            <SheetsView teamSlug={slug} onToggleView={handleToggleView} />
          ) : (
            <UploadSheet onUpload={handleUpload} onToggleView={handleToggleView} />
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