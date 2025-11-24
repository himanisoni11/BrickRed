import React from 'react';

interface EmptyStateSectionProps {
  timeSeriesData: Array<{ count: number }>;
  livestockCounts?: any[];
  onShowFilters: () => void;
}

const EmptyStateSection: React.FC<EmptyStateSectionProps> = ({
  timeSeriesData,
  livestockCounts,
  onShowFilters
}) => {
  // Show message when no data is available in selected date range
  if (timeSeriesData && timeSeriesData.length > 0 && !timeSeriesData.some(data => data.count > 0)) {
    return (
      <div className="bg-surfaceColor border border-borderColor text-textColor rounded-lg p-8 shadow-sm text-center">
        <h2 className="text-xl font-medium text-headerColor mb-4">
          No data for selected period
        </h2>
        <p className="text-textColor mb-6">
          Records exist but not in the selected date range
        </p>
        <button
          onClick={onShowFilters}
          className="inline-flex items-center px-4 py-2 border border-borderColor text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Adjust Date Range
        </button>
      </div>
    );
  }

  // Show alternative content when no data is available
  if (!livestockCounts || livestockCounts.length === 0) {
    return (
      <div className="bg-surfaceColor border border-borderColor text-textColor rounded-lg p-8 shadow-sm text-center">
        <h2 className="text-xl font-medium text-headerColor mb-4">
          No data available
        </h2>
        <p className="text-textColor mb-6">
          Try different filters to see livestock data
        </p>
        <button
          onClick={onShowFilters}
          className="inline-flex items-center px-4 py-2 border border-borderColor text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
        >
          Adjust Filters
        </button>
      </div>
    );
  }

  return null;
};

export default EmptyStateSection;
