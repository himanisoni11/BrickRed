import React, { useState } from 'react';
import { useBalanceSheets, useDeleteBalanceSheet } from 'hooks/herdManagement/financial/useBalanceSheets';
import { useAssetValuationSheets, useDeleteAssetValuationSheet } from 'hooks/herdManagement/financial/useAssetValuationSheets';
import { useExportBalanceSheet, useExportAssetValuationSheet } from 'hooks/herdManagement/financial/useExportSheets';
import { ChevronDownIcon, ChevronRightIcon, DocumentTextIcon, CalendarIcon, HashtagIcon } from '@heroicons/react/24/outline';

interface SheetsViewProps {
  teamSlug: string;
  onToggleView: () => void;
}

interface SheetTileProps {
  sheet: {
    id: string;
    name: string;
    fileName: string | null;
    uploadedAt: string;
    _count: {
      entries: number;
    };
  };
  type: 'balance' | 'asset';
  teamSlug: string;
  onDeleted: () => void;
}

function SheetTile({ sheet, type, teamSlug, onDeleted }: SheetTileProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { exportSheet: exportBalanceSheet, loading: exportingBalance } = useExportBalanceSheet(teamSlug);
  const { exportSheet: exportAssetSheet, loading: exportingAsset } = useExportAssetValuationSheet(teamSlug);
  const { deleteSheet: deleteBalanceSheet, loading: deletingBalance } = useDeleteBalanceSheet(teamSlug);
  const { deleteSheet: deleteAssetSheet, loading: deletingAsset } = useDeleteAssetValuationSheet(teamSlug);

  const handleExport = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      if (type === 'balance') {
        await exportBalanceSheet(sheet.id);
      } else {
        await exportAssetSheet(sheet.id);
      }
    } catch (error) {
      console.error('Export failed:', error);
      // You could add a toast notification here
    }
  };

  const handleDelete = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this sheet? This action cannot be undone.')) {
      return;
    }
    try {
      if (type === 'balance') {
        await deleteBalanceSheet(sheet.id);
      } else {
        await deleteAssetSheet(sheet.id);
      }
      onDeleted(); // Refresh the sheets list
    } catch (error) {
      console.error('Delete failed:', error);
      // You could add a toast notification here
    }
  };

  const isExporting = type === 'balance' ? exportingBalance : exportingAsset;
  const isDeleting = type === 'balance' ? deletingBalance : deletingAsset;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-sm">
      <div 
        className="p-4 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">
                {sheet.name}
              </h3>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="inline-flex items-center justify-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
              {sheet._count.entries} entries
            </span>
            {isExpanded ? (
              <ChevronDownIcon className="h-5 w-5 text-gray-400" />
            ) : (
              <ChevronRightIcon className="h-5 w-5 text-gray-400" />
            )}
          </div>
        </div>
      </div>
      
      {isExpanded && (
        <div className="px-4 pb-4 border-t border-gray-200 dark:border-gray-700">
          <div className="pt-4 space-y-3">
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <CalendarIcon className="h-4 w-4" />
              <span>Uploaded: {formatDate(sheet.uploadedAt)}</span>
            </div>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <HashtagIcon className="h-4 w-4" />
              <span>{sheet._count.entries} entries</span>
            </div>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <DocumentTextIcon className="h-4 w-4" />
              <span>Type: {type === 'balance' ? 'Balance Sheet' : 'Asset Valuation'}</span>
            </div>
            
            <div className="pt-2 flex space-x-2">
              <button 
                className="px-3 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300 border border-gray-200 dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors disabled:opacity-50"
                onClick={handleExport}
                disabled={isExporting}
              >
                {isExporting ? 'Exporting...' : 'Export'}
              </button>
              <button 
                className="px-3 py-1.5 text-xs font-medium text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 border border-red-200 dark:border-red-800 rounded hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors disabled:opacity-50"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SheetsView({ teamSlug, onToggleView }: SheetsViewProps) {
  const { sheets: balanceSheets, isLoading: loadingBalance, isError: errorBalance, mutate: mutateBalance } = useBalanceSheets(teamSlug);
  const { sheets: assetSheets, isLoading: loadingAsset, isError: errorAsset, mutate: mutateAsset } = useAssetValuationSheets(teamSlug);

  const isLoading = loadingBalance || loadingAsset;
  const hasError = errorBalance || errorAsset;

  if (isLoading) {
    return (
      <div className="rounded-2xl w-full min-h-[340px] p-8 bg-surfaceColor text-textColor shadow-sm">
        <div className="animate-pulse">
          <div className="flex items-center justify-between mb-6">
            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
          </div>
          <div className="space-y-6">
            <div>
              <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-32 mb-2"></div>
              <div className="space-y-3">
                <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            </div>
            <div>
              <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-40 mb-2"></div>
              <div className="space-y-3">
                <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
                <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="rounded-2xl w-full min-h-[340px] p-8 bg-surfaceColor text-textColor shadow-sm">
        <div className="text-center">
          <div className="text-red-600 dark:text-red-400 mb-2">
            Error loading sheets
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Please try refreshing the page
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl w-full p-8 bg-surfaceColor text-textColor shadow-sm border border-borderColor">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-poppins font-semibold text-[22px] text-headerColor m-0">Sheets</h2>
        <button
          onClick={onToggleView}
          className="text-sm text-[#707070] bg-none border-none cursor-pointer underline"
          type="button"
        >
          Upload Sheet
        </button>
      </div>

      {/* Balance Sheets Section */}
      <div className="mb-8">
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Balance Sheets
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {balanceSheets.length} sheets uploaded
          </p>
        </div>
        
        <div className="space-y-3">
          {balanceSheets.length === 0 ? (
            <div className="text-center py-8">
              <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400">
                No balance sheets uploaded yet
              </p>
            </div>
          ) : (
            balanceSheets.map((sheet) => (
              <SheetTile key={sheet.id} sheet={sheet} type="balance" teamSlug={teamSlug} onDeleted={mutateBalance} />
            ))
          )}
        </div>
      </div>

      {/* Asset Valuation Sheets Section */}
      <div>
        <div className="mb-4">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
            Asset Valuation Sheets
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {assetSheets.length} sheets uploaded
          </p>
        </div>
        
        <div className="space-y-3">
          {assetSheets.length === 0 ? (
            <div className="text-center py-8">
              <DocumentTextIcon className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400">
                No asset valuation sheets uploaded yet
              </p>
            </div>
          ) : (
            assetSheets.map((sheet) => (
              <SheetTile key={sheet.id} sheet={sheet} type="asset" teamSlug={teamSlug} onDeleted={mutateAsset} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
