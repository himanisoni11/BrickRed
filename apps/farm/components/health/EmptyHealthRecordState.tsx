import React from 'react';
import { ButtonFromTheme } from '@saas-monorepo/ui';

interface EmptyHealthRecordStateProps {
  onAddHealthRecord?: () => void;
  hasFilters?: boolean;
}

const EmptyHealthRecordState: React.FC<EmptyHealthRecordStateProps> = ({
  onAddHealthRecord,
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
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">
          No health records found
        </h3>
        <p className="text-disabledTextColor mb-4">
          No health records match your current filters. Try adjusting your
          search criteria.
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">
          No health records yet
        </h3>
        <p className="text-disabledTextColor mb-4">
          Create your first health record to start tracking your livestock
          health
        </p>
        {onAddHealthRecord && (
          <ButtonFromTheme
            onClick={onAddHealthRecord}
            size="md"
            className="mx-auto"
          >
            + Add Your First Health Record
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);

export default EmptyHealthRecordState;
