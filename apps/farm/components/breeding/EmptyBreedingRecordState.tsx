import React from 'react';
import { ButtonFromTheme } from '@saas-monorepo/ui';

interface EmptyBreedingRecordStateProps {
  onAddBreedingRecord?: () => void;
  hasFilters?: boolean;
}

const EmptyBreedingRecordState: React.FC<EmptyBreedingRecordStateProps> = ({
  onAddBreedingRecord,
  hasFilters = false,
}) => (
  <div className="p-8 text-center">
    <div className="text-disabledTextColor mb-4">
      <svg
        className="h-12 w-12 mx-auto mb-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1}
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
        />
      </svg>
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">
          No breeding records found
        </h3>
        <p className="text-disabledTextColor mb-4">
          No breeding records match your current filters. Try adjusting your
          search criteria.
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">
          No breeding records yet
        </h3>
        <p className="text-disabledTextColor mb-4">
          Create your first breeding record to start tracking your livestock
          reproduction
        </p>
        {onAddBreedingRecord && (
          <ButtonFromTheme
            onClick={onAddBreedingRecord}
            size="md"
            className="mx-auto"
          >
            + Add Your First Breeding Record
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);

export default EmptyBreedingRecordState;
