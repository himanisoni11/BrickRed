import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';

interface EmptyMedicationStateProps {
  onAddMedication?: () => void;
  hasFilters?: boolean;
}

const EmptyMedicationState: React.FC<EmptyMedicationStateProps> = ({ onAddMedication, hasFilters = false }) => (
  <div className="p-8 text-center">
    <div className="text-disabledTextColor mb-4">
      <svg className="h-12 w-12 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
      </svg>
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No medications found</h3>
        <p className="text-disabledTextColor mb-4">
          No medications match your current filters. Try adjusting your search criteria.
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No medications yet</h3>
        <p className="text-disabledTextColor mb-4">
          Create your first medication to start managing your medical inventory
        </p>
        {onAddMedication && (
          <ButtonFromTheme
            onClick={onAddMedication}
            size="md"
            className="mx-auto"
          >
            + Add Your First Medication
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);

export default EmptyMedicationState;
