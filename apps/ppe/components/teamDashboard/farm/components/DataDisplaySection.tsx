import React from 'react';
import { Table } from '@/components/shared/table/Table';
import { TableBodyType } from '@/components/shared/table/TableBody';
import ChartSection from './ChartSection';
import ZoneChartSection from './ZoneChartSection';
import { TimeSeriesData, ZoneData } from '../types';
import { Theme } from '@prisma/client';

interface DataDisplaySectionProps {
  viewMode: 'chart' | 'table';
  timeSeriesData: TimeSeriesData[];
  zoneData: ZoneData[];
  timeSeriesColumns: string[];
  zoneColumns: string[];
  prepareTimeSeriesTableData: () => TableBodyType[];
  prepareZoneTableData: () => TableBodyType[];
  selectedLocationId: string;
  theme?: Theme | null;
  timeSeriesLoading: boolean;
  timeSeriesError: Error | null;
  zoneLoading: boolean;
  zoneError: Error | null;
  livestockCountLoading: boolean;
  livestockCountError: string | null;
  livestockCounts?: any[];
}

const DataDisplaySection: React.FC<DataDisplaySectionProps> = ({
  viewMode,
  timeSeriesData,
  zoneData,
  timeSeriesColumns,
  zoneColumns,
  prepareTimeSeriesTableData,
  prepareZoneTableData,
  selectedLocationId,
  theme,
  timeSeriesLoading,
  timeSeriesError,
  zoneLoading,
  zoneError,
  livestockCountLoading,
  livestockCountError,
  livestockCounts
}) => {
  const WithSectionLoadingAndError = ({
    isLoading,
    error,
    children
  }: {
    isLoading: boolean;
    error: Error | null;
    children: React.ReactNode;
  }) => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700">
          <p>Error loading data: {error.message}</p>
        </div>
      );
    }

    return <>{children}</>;
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* Animal Count Trend Chart */}
      <WithSectionLoadingAndError 
        isLoading={timeSeriesLoading || livestockCountLoading} 
        error={timeSeriesError || (livestockCountError ? new Error(livestockCountError) : null)}
      >
        {viewMode === 'chart' ? (
          <ChartSection
            timeSeriesData={timeSeriesData}
            viewMode={viewMode}
            selectedLocationId={selectedLocationId}
            theme={theme}
          />
        ) : (
          <Table 
            heading="Livestock Count Table"
            cols={timeSeriesColumns}
            body={prepareTimeSeriesTableData()}
            noMoreResults={timeSeriesData.length === 0 || !timeSeriesData.some(data => data.count > 0)}
          />
        )}
      </WithSectionLoadingAndError>

      {/* Zone-wise Count Section */}
      {(selectedLocationId !== 'all' || (livestockCounts && livestockCounts.length > 0)) && (
        <WithSectionLoadingAndError 
          isLoading={zoneLoading} 
          error={zoneError}
        >
          {viewMode === 'chart' ? (
            <ZoneChartSection
              zoneData={zoneData}
              viewMode={viewMode}
              theme={theme}
            />
          ) : (
            <Table 
              heading="Zone Count Table"
              cols={zoneColumns}
              body={prepareZoneTableData()}
              noMoreResults={zoneData.length === 0}
            />
          )}
        </WithSectionLoadingAndError>
      )}
    </div>
  );
};

export default DataDisplaySection;
