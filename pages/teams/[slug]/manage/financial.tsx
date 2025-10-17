import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { 
  ArrowDownTrayIcon,
} from '@heroicons/react/24/outline';
import { Loading } from 'components/shared';
import StatCard from 'components/dashboard/StatCard';
import SummaryCard from 'components/dashboard/SummaryCard';
import ListCard from 'components/dashboard/ListCard';
import DropdownFilter from 'components/dashboard/DropdownFilter';
import BalanceSheetTable from 'components/financial/BalanceSheetTable';
import AssetValuationTable from 'components/financial/AssetValuationTable';
import AssetValuationChart from 'components/financial/AssetValuationChart';
import MonthlyTrendsChart from 'components/financial/MonthlyTrendsChart';
import LivestockValueChart from 'components/financial/LivestockValueChart';
import UploadSheet from '@/components/financial/UploadSheet';
import QuickActionsModal from 'components/financial/QuickActionsModal';
import { useFinancial } from 'hooks/herdManagement/financial/useFinancial';
import { useCreateBalanceSheetEntries } from 'hooks/herdManagement/financial/useCreateBalanceSheetEntires';
import { useCreateAssetValuationEntries } from 'hooks/herdManagement/financial/useCreateAssetValuationEntries';
import useColors from 'hooks/useColors';
import useSWR from 'swr';
import { useCreateFinancialEventsEntries } from 'hooks/herdManagement/financial/useCreateFinancialEventsEntries';

export default function FinancialPage() {
  const { query } = useRouter();
  const slug = query.slug as string;
  const { primaryColor } = useColors();

  // State for filtering and upload
  const [filter, setFilter] = useState<string>('ALL');
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'success' | 'error' | 'loading'>('idle');
  const [uploadMessage, setUploadMessage] = useState<string>('');

  // Add modal state for Quick Actions
  const [quickActionModal, setQuickActionModal] = useState<{
    isOpen: boolean;
    actionType: 'ADD_INCOME' | 'RECORD_EXPENSE' | 'ASSET_VALUATION' | 'GENERATE_REPORT' | null;
  }>({
    isOpen: false,
    actionType: null
  });

  // Use financial hook for data and error/loading handling
  const { financial, isLoading, isError, error, mutate } = useFinancial(slug);

  // Add hook for balance sheet data
  const { data: balanceSheetData, isLoading: isLoadingBalanceSheet } = useSWR(
    slug ? `/api/teams/${slug}/manage/financial/balance-sheet?limit=100` : null,
    async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error('Failed to fetch balance sheet data');
      return res.json();
    }
  );

  const { uploadEntries: uploadBalanceSheet, loading: loadingBalanceSheet } = useCreateBalanceSheetEntries(slug);
  const { uploadEntries: uploadAssetValuation, loading: loadingAssetValuation } = useCreateAssetValuationEntries(slug);
  const { uploadEntries: uploadFinancialEvents, loading: loadingFinancialEvents } = useCreateFinancialEventsEntries(slug);

  // Format date for display (top right)
  const formatHeaderDate = () => {
    const now = new Date();
    const day = now.getDate().toString().padStart(2, '0');
    const month = now.toLocaleString('default', { month: 'long' });
    const year = now.getFullYear();
    let hours = now.getHours();
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `Today ${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
  };

  // Dropdown options for financial filtering
  const filterOptions = [
    { value: 'ALL', label: 'All' },
    { value: 'ASSETS', label: 'Assets', sub: '(Livestock, Land, Equipment)' },
    { value: 'LIABILITIES', label: 'Liabilities', sub: '(Loans & Payables)' },
  ];

  // Handler for uploaded CSV data - Updated to support FINANCIAL_EVENTS
  const handleUpload = async (type: 'ASSET_VALUATION' | 'BALANCE_SHEET' | 'FINANCIAL_EVENTS', rows: any[]) => {
    setUploadStatus('loading');
    setUploadMessage('');
    try {
      if (type === 'BALANCE_SHEET') {
        await uploadBalanceSheet(rows);
      } else if (type === 'ASSET_VALUATION') {
        await uploadAssetValuation(rows);
      } else if (type === 'FINANCIAL_EVENTS') {
        await uploadFinancialEvents(rows);
      }
      setUploadStatus('success');
      setUploadMessage('Upload successful!');
      // Refresh financial data
      mutate();
    } catch (err: any) {
      setUploadStatus('error');
      setUploadMessage(err?.message || 'Upload failed');
      console.error('Upload failed:', err);
      throw err;
    }
    setTimeout(() => setUploadStatus('idle'), 3000);
  };

  // Handler for export report button
  const handleExportReport = () => {
    // TODO: Implement actual export functionality
    const csvContent = generateFinancialReport();
    downloadCSV(csvContent, `financial-report-${new Date().toISOString().split('T')[0]}.csv`);
  };

  const generateFinancialReport = () => {
    if (!financial) return '';
    
    const headers = ['Metric', 'Value'];
    const data = [
      ['Total Animals', financial.overview.totalAnimals],
      ['Active Animals', financial.overview.activeAnimals],
      ['Monthly Revenue', `$${financial.overview.monthlyRevenue.toLocaleString()}`],
      ['Monthly Costs', `$${financial.overview.monthlyCosts.toLocaleString()}`],
      ['Monthly Profit', `$${financial.overview.monthlyProfit.toLocaleString()}`],
      ['Average Weight', `${financial.overview.averageWeight} lbs`],
      ['Pasture Utilization', `${financial.pastures.averageUtilization.toFixed(1)}%`],
    ];
    
    return [headers, ...data].map(row => row.join(',')).join('\n');
  };

  const downloadCSV = (content: string, filename: string) => {
    const blob = new Blob([content], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Handler for Quick Actions
  const handleQuickAction = (actionType: 'ADD_INCOME' | 'RECORD_EXPENSE' | 'ASSET_VALUATION' | 'GENERATE_REPORT') => {
    setQuickActionModal({
      isOpen: true,
      actionType
    });
  };

  const closeQuickActionModal = () => {
    setQuickActionModal({
      isOpen: false,
      actionType: null
    });
  };

  const handleQuickActionSuccess = () => {
    // Refresh financial data after successful action
    mutate();
    // Show success message
    setUploadStatus('success');
    setUploadMessage('Financial data updated successfully!');
    setTimeout(() => setUploadStatus('idle'), 3000);
  };

  // Enhanced loading state check to include all upload operations
  if (isLoading || isLoadingBalanceSheet || loadingBalanceSheet || loadingAssetValuation || loadingFinancialEvents) {
    return <Loading />;
  }
  if (isError)
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 p-4 rounded-md mx-8 my-4">
        Error loading financial data: {error?.message || 'Unknown error'}
      </div>
    );

  if (!financial || !financial.charts) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 text-yellow-600 p-4 rounded-md mx-8 my-4">
        No financial data available
      </div>
    );
  }

  // Process balance sheet data from API instead of separate fetch
  const processBalanceSheetData = () => {
    if (!financial?.balanceSheet) {
      return {
        assets: [],
        liabilities: [],
        totalAssets: 0,
        totalLiabilities: 0
      };
    }

    // Use real data from API response
    const assets = [
      { name: 'Livestock Value', value: financial.balanceSheet.assets.livestock },
      { name: 'Land & Buildings', value: financial.balanceSheet.assets.land },
      { name: 'Equipment', value: financial.balanceSheet.assets.equipment },
      { name: 'Inventory', value: financial.balanceSheet.assets.inventory },
      { name: 'Cash & Receivables', value: financial.balanceSheet.assets.cash }
    ].filter(asset => asset.value > 0); // Only show assets with values

    const liabilities = financial.balanceSheet.liabilities.breakdown;

    return {
      assets,
      liabilities,
      totalAssets: financial.balanceSheet.assets.total,
      totalLiabilities: financial.balanceSheet.liabilities.total
    };
  };

  const { assets, liabilities, totalAssets, totalLiabilities } = processBalanceSheetData();

  return (
    <div className="space-y-3 sm:space-y-4 h-full flex flex-col py-5 sm:py-8 px-3 sm:px-4 lg:pl-8 lg:pr-12">
      {/* Header row with title, filter, date, and export button */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
        <div className="flex items-center gap-3 sm:gap-4 w-full sm:w-auto">
          <div className="flex items-center space-x-2">
            <h2
              style={{
                fontFamily: 'Poppins, sans-serif',
                fontWeight: 600,
                fontSize: '24px',
                lineHeight: '32px',
                textAlign: 'left',
                letterSpacing: '0px',
                color: '#17355D',
                opacity: 1,
                marginBottom: '0px',
                marginTop: '0px',
              }}
              className="font-semibold text-xl sm:text-3xl sm:!text-[32px] sm:!leading-[40px]"
            >
              Financial Management
            </h2>
          </div>
          <div className="hidden sm:block">
            <DropdownFilter
              filter={filter}
              setFilter={setFilter}
              options={filterOptions}
              primaryColor={primaryColor || undefined}
            />
          </div>
        </div>
        <div className="flex-1 hidden lg:block" />
        <div className="flex flex-row items-center justify-between w-full sm:w-auto gap-3 sm:gap-8">
          <span
            className="font-normal text-xs sm:text-sm leading-tight text-left sm:text-right text-[#17355D] opacity-100"
            style={{
              fontFamily: 'Poppins, sans-serif',
            }}
          >
            {formatHeaderDate()}
          </span>
          <button
            className="flex items-center justify-center gap-2 text-headerColor text-xs sm:text-sm font-medium transition w-auto sm:w-44 h-10 sm:h-12 border border-gray-300 rounded-lg bg-white px-3 sm:px-4"
            style={{
              opacity: 1,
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
            <ArrowDownTrayIcon
              className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 opacity-100 transition"
            />
            <span
              className="font-normal text-xs sm:text-sm leading-snug text-right text-black opacity-70 inline-block whitespace-nowrap"
              style={{
                fontFamily: 'Poppins, sans-serif',
              }}
            >
              Export Report
            </span>
          </button>
        </div>
      </div>

      {/* Financial Overview Stats - Now using real data */}
      <div className="flex flex-col gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <StatCard 
            title="Total Assets Value"
            value={`$${financial.overview.totalAssets.toLocaleString()}`}
            description="(Livestock, Land, Equipment, Inventory)"
            primaryColor={primaryColor || undefined}
            backgroundColor="#FBE3D6"
            className="w-full h-36 sm:h-48"
          />
          <StatCard 
            title="Monthly Revenue"
            value={`$${financial.overview.monthlyRevenue.toLocaleString()}`}
            description="Sales and income"
            primaryColor={primaryColor || undefined}
            backgroundColor="#DFE6F8"
            className="w-full h-36 sm:h-48"
          />
          <StatCard 
            title="Monthly Expenses"
            value={`$${financial.overview.monthlyCosts.toLocaleString()}`}
            description="Costs and expenditures"
            primaryColor={primaryColor || undefined}
            backgroundColor="#DFF2F0"
            className="w-full h-36 sm:h-48"
          />
          <StatCard 
            title="Net Worth"
            value={`$${financial.overview.netWorth.toLocaleString()}`}
            description="Assets minus liabilities"
            primaryColor={primaryColor || undefined}
            backgroundColor="#FADADF"
            className="w-full h-36 sm:h-48"
          />
        </div>
      </div>
      
      <div className="mb-12 sm:mb-16" />

      {/* Main content: financial summaries and upload */}
      <div className="flex flex-col gap-6 sm:gap-8 lg:flex-row">
        {/* Left Column */}
        <div className="w-full lg:w-3/4">
          <div className="space-y-6 sm:space-y-8">
            {/* Balance Sheet Summary with Real Data */}
            <div
              style={{
                background: '#FFFFFF 0% 0% no-repeat padding-box',
                border: '1px solid #D5D5D5',
                borderRadius: '8px',
                opacity: 1,
                minHeight: '353px',
                minWidth: '0',
                boxSizing: 'border-box',
              }}
              className="overflow-hidden px-2 py-2 w-full"
            >
              <div className="flex justify-between items-start px-3 sm:px-4 pt-3 sm:pt-4 pb-2">
                <div>
                  <h3
                    style={{
                      fontFamily: 'Poppins, sans-serif',
                      fontWeight: 600,
                      fontSize: '20px',
                      lineHeight: '30px',
                      color: '#17355D',
                      marginBottom: 0,
                      letterSpacing: '0px',
                    }}
                    className="mb-0 leading-tight text-base sm:text-lg md:text-xl md:!text-[20px] md:!leading-[30px]"
                  >
                    Balance Sheet
                  </h3>
                  <div
                    style={{
                      textAlign: 'left',
                      letterSpacing: '0px',
                      color: '#5E6C84',
                      opacity: 1,
                      fontSize: '13px',
                      height: '20px',
                    }}
                    className="mt-1 text-[10px] sm:text-xs md:text-sm md:!text-[13px]"
                  >
                    Asset and liability breakdown from your financial records
                  </div>
                </div>
                <a
                  href="#"
                  style={{
                    textAlign: 'left',
                    fontFamily: 'Poppins, sans-serif',
                    fontWeight: 400,
                    fontSize: '15px',
                    lineHeight: '23px',
                    letterSpacing: '0px',
                    color: '#666666',
                    opacity: 0.7,
                    display: 'inline-block',
                    height: '21px',
                  }}
                  className="font-normal text-[10px] sm:text-xs md:text-sm md:!text-[15px] md:!leading-[23px]"
                >
                  View All
                </a>
              </div>
              <div className="border-t border-2 border-borderColor mx-3 sm:mx-4 my-2 sm:my-3" />
              <div className="px-3 sm:px-4 pb-3 sm:pb-4">
                {/* Balance Sheet Layout with Real Data */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Assets Column */}
                  <div>
                    <h4 
                      style={{
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 600,
                        fontSize: '16px',
                        lineHeight: '24px',
                        color: '#3182ce',
                        marginBottom: '12px',
                      }}
                      className="text-blue-600"
                    >
                      Assets
                    </h4>
                    <div className="space-y-2">
                      {assets.length > 0 ? (
                        assets.map((asset: any, index: number) => (
                          <div key={index} className="flex justify-between items-center py-2">
                            <span 
                              style={{
                                fontFamily: 'Poppins, sans-serif',
                                fontWeight: 400,
                                fontSize: '14px',
                                color: '#4a5568',
                              }}
                              className="text-gray-600"
                            >
                              {asset.name}
                            </span>
                            <span 
                              style={{
                                fontFamily: 'Poppins, sans-serif',
                                fontWeight: 600,
                                fontSize: '14px',
                                color: '#2d3748',
                              }}
                              className="font-semibold"
                            >
                              ${asset.value.toLocaleString()}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="flex justify-between items-center py-2">
                          <span 
                            style={{
                              fontFamily: 'Poppins, sans-serif',
                              fontWeight: 400,
                              fontSize: '14px',
                              color: '#9ca3af',
                            }}
                            className="text-gray-400 italic"
                          >
                            No asset records found
                          </span>
                          <span 
                            style={{
                              fontFamily: 'Poppins, sans-serif',
                              fontWeight: 600,
                              fontSize: '14px',
                              color: '#2d3748',
                            }}
                            className="font-semibold"
                          >
                            $0
                          </span>
                        </div>
                      )}
                      {/* Total Assets */}
                      <div className="flex justify-between items-center py-2 border-t border-gray-200 mt-2">
                        <span 
                          style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontWeight: 600,
                            fontSize: '14px',
                            color: '#2d3748',
                          }}
                          className="font-semibold"
                        >
                          Total Assets
                        </span>
                        <span 
                          style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontWeight: 700,
                            fontSize: '14px',
                            color: '#2d3748',
                          }}
                          className="font-bold"
                        >
                          ${totalAssets.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Liabilities Column */}
                  <div>
                    <h4 
                      style={{
                        fontFamily: 'Poppins, sans-serif',
                        fontWeight: 600,
                        fontSize: '16px',
                        lineHeight: '24px',
                        color: '#3182ce',
                        marginBottom: '12px',
                      }}
                      className="text-blue-600"
                    >
                      Liabilities
                    </h4>
                    <div className="space-y-2">
                      {liabilities.length > 0 ? (
                        liabilities.map((liability: any, index: number) => (
                          <div key={index} className="flex justify-between items-center py-2">
                            <span 
                              style={{
                                fontFamily: 'Poppins, sans-serif',
                                fontWeight: 400,
                                fontSize: '14px',
                                color: '#4a5568',
                              }}
                              className="text-gray-600"
                            >
                              {liability.name}
                            </span>
                            <span 
                              style={{
                                fontFamily: 'Poppins, sans-serif',
                                fontWeight: 600,
                                fontSize: '14px',
                                color: '#2d3748',
                              }}
                              className="font-semibold"
                            >
                              ${liability.value.toLocaleString()}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div className="flex justify-between items-center py-2">
                          <span 
                            style={{
                              fontFamily: 'Poppins, sans-serif',
                              fontWeight: 400,
                              fontSize: '14px',
                              color: '#9ca3af',
                            }}
                            className="text-gray-400 italic"
                          >
                            No liability records found
                          </span>
                          <span 
                            style={{
                              fontFamily: 'Poppins, sans-serif',
                              fontWeight: 600,
                              fontSize: '14px',
                              color: '#2d3748',
                            }}
                            className="font-semibold"
                          >
                            $0
                          </span>
                        </div>
                      )}
                      {/* Total Liabilities */}
                      <div className="flex justify-between items-center py-2 border-t border-gray-200 mt-2">
                        <span 
                          style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontWeight: 600,
                            fontSize: '14px',
                            color: '#2d3748',
                          }}
                          className="font-semibold"
                        >
                          Total Liabilities
                        </span>
                        <span 
                          style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontWeight: 700,
                            fontSize: '14px',
                            color: '#2d3748',
                          }}
                          className="font-bold"
                        >
                          ${totalLiabilities.toLocaleString()}
                        </span>
                      </div>
                      {/* Net Worth */}
                      <div className="flex justify-between items-center py-2 border-t border-gray-300 mt-2">
                        <span 
                          style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontWeight: 700,
                            fontSize: '14px',
                            color: '#059669',
                          }}
                          className="font-bold text-green-600"
                        >
                          Net Worth
                        </span>
                        <span 
                          style={{
                            fontFamily: 'Poppins, sans-serif',
                            fontWeight: 700,
                            fontSize: '14px',
                            color: '#059669',
                          }}
                          className="font-bold text-green-600"
                        >
                          ${(totalAssets - totalLiabilities).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Assets Valuation Summary with Server-Calculated Chart */}
            <SummaryCard 
              title="Assets Valuation"
              subtitle="Livestock valuation trends over time"
              primaryActionLabel="View More"
              primaryColor={primaryColor || undefined}
            >
              <AssetValuationChart
                data={financial.charts.assetValuation.data}
                currentValue={financial.charts.assetValuation.currentValue}
                averageValue={financial.charts.assetValuation.averageValue}
                title={financial.charts.assetValuation.title}
                period={financial.charts.assetValuation.period}
              />
            </SummaryCard>

            {/* Monthly Trends and Analytics with Server-Calculated Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 lg:gap-8">
              <ListCard
                title="Monthly Trends"
                subtitle="Last 6 months performance"
                items={[
                  { label: "Current Revenue", value: `$${financial.overview.monthlyRevenue.toLocaleString()}` },
                  { label: "Current Expenses", value: `$${financial.overview.monthlyCosts.toLocaleString()}` },
                  { label: "Current Profit", value: `$${financial.overview.monthlyProfit.toLocaleString()}` },
                  { label: "Trend", value: financial.financial.trends.length > 1 && 
                    financial.financial.trends[financial.financial.trends.length - 1].revenue > 
                    financial.financial.trends[financial.financial.trends.length - 2].revenue ? "↗ Up" : "↘ Down" }
                ]}
              >
                <MonthlyTrendsChart
                  data={financial.charts.monthlyTrends.data}
                  period={financial.charts.monthlyTrends.period}
                />
              </ListCard>
              
              <ListCard
                title="Livestock Value"
                subtitle="Asset distribution breakdown"
                items={[
                  { label: "Total Animals", value: financial.overview.totalAnimals },
                  { label: "Active Animals", value: financial.overview.activeAnimals },
                  { label: "Avg Weight", value: `${financial.overview.averageWeight} lbs` },
                  { label: "Est. Value", value: `$${financial.charts.livestockValue.totalValue.toLocaleString()}` }
                ]}
              >
                <LivestockValueChart
                  data={financial.charts.livestockValue.data}
                  totalValue={financial.charts.livestockValue.totalValue}
                />
              </ListCard>
            </div>
          </div>
        </div>
        
        {/* Right Column - Upload and Quick Actions */}
        <div className="w-full lg:w-1/4">
          <div className="space-y-4 sm:space-y-6">
            {/* Upload Section */}
            <div className="bg-surfaceColor border-borderColor border rounded-2xl">
              <UploadSheet onUpload={handleUpload} />
              {(uploadStatus !== 'idle' || loadingBalanceSheet || loadingAssetValuation || loadingFinancialEvents) && (
                <div
                  className={`mt-4 mx-4 px-4 py-2 rounded text-sm font-semibold ${
                    uploadStatus === 'success' && !loadingBalanceSheet && !loadingAssetValuation && !loadingFinancialEvents
                      ? 'bg-green-50 text-green-700 border border-green-200'
                      : uploadStatus === 'error' && !loadingBalanceSheet && !loadingAssetValuation && !loadingFinancialEvents
                      ? 'bg-red-50 text-red-700 border border-red-200'
                      : 'bg-blue-50 text-blue-700 border border-blue-200'
                  }`}
                >
                  {loadingBalanceSheet ? 'Uploading balance sheet data...' :
                   loadingAssetValuation ? 'Uploading asset valuation data...' :
                   loadingFinancialEvents ? 'Uploading financial events data...' :
                   uploadMessage}
                </div>
              )}
            </div>

            {/* Quick Financial Actions - Now Functional */}
            <ListCard
              title="Quick Actions"
              items={[
                { 
                  label: "Add Income", 
                  value: (
                    <button
                      onClick={() => handleQuickAction('ADD_INCOME')}
                      className="text-green-600 hover:text-green-800 font-semibold"
                    >
                      +
                    </button>
                  )
                },
                { 
                  label: "Record Expense", 
                  value: (
                    <button
                      onClick={() => handleQuickAction('RECORD_EXPENSE')}
                      className="text-red-600 hover:text-red-800 font-semibold"
                    >
                      +
                    </button>
                  )
                },
                { 
                  label: "Asset Valuation", 
                  value: (
                    <button
                      onClick={() => handleQuickAction('ASSET_VALUATION')}
                      className="text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      →
                    </button>
                  )
                },
                { 
                  label: "Generate Report", 
                  value: (
                    <button
                      onClick={() => handleQuickAction('GENERATE_REPORT')}
                      className="text-purple-600 hover:text-purple-800 font-semibold"
                    >
                      →
                    </button>
                  )
                }
              ]}
            />
          </div>
        </div>
      </div>

      {/* Financial Tables Section */}
      <div className="mt-12 sm:mt-16">
        <div className="flex flex-col gap-12">
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <BalanceSheetTable teamSlug={slug} />
          </div>
          <div className="overflow-x-auto -mx-4 sm:mx-0">
            <AssetValuationTable teamSlug={slug} />
          </div>
        </div>
      </div>

      {/* Quick Actions Modal */}
      {quickActionModal.actionType && (
        <QuickActionsModal
          isOpen={quickActionModal.isOpen}
          onClose={closeQuickActionModal}
          actionType={quickActionModal.actionType}
          teamSlug={slug}
          onSuccess={handleQuickActionSuccess}
        />
      )}
    </div>
  );
}