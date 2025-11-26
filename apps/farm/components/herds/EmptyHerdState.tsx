import React from 'react';
import { ButtonFromTheme } from '@saas-monorepo/ui';

interface EmptyHerdStateProps {
  onAddHerd?: () => void;
  hasFilters?: boolean;
}

const EmptyHerdState: React.FC<EmptyHerdStateProps> = ({
  onAddHerd,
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
          d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
        />
      </svg>
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">
          No herds found
        </h3>
        <p className="text-disabledTextColor mb-4">
          No herds match your current filters. Try adjusting your search
          criteria.
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">
          No herds yet
        </h3>
        <p className="text-disabledTextColor mb-4">
          Create your first herd to start organizing your livestock
        </p>
        {onAddHerd && (
          <ButtonFromTheme onClick={onAddHerd} size="md" className="mx-auto">
            + Add Your First Herd
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);

export default EmptyHerdState;
