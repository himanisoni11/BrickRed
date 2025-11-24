import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface EmptyWeightRecordStateProps {
  onAddWeightRecord?: () => void;
  hasFilters?: boolean;
}

const EmptyWeightRecordState: React.FC<EmptyWeightRecordStateProps> = ({ onAddWeightRecord, hasFilters = false }) => (
  <div className="p-8 text-center">
    <div className="text-disabledTextColor mb-4">
      <svg className="h-12 w-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3" />
      </svg>
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No weight records found</h3>
        <p className="text-disabledTextColor mb-4">
          No weight records match your current filters. Try adjusting your search criteria.
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No weight records yet</h3>
        <p className="text-disabledTextColor mb-4">
          Create your first weight record to start tracking your livestock growth
        </p>
        {onAddWeightRecord && (
          <ButtonFromTheme
            onClick={onAddWeightRecord}
            size="md"
            className="mx-auto"
          >
            + Add Your First Weight Record
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);

export default EmptyWeightRecordState;
