import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import { MapPinIcon } from '@heroicons/react/24/outline';

interface EmptyPastureStateProps {
  onAddPasture?: () => void;
  hasFilters?: boolean;
  zoneId?: string; // <-- Add this prop
}

const EmptyPastureState: React.FC<EmptyPastureStateProps> = ({
  onAddPasture,
  hasFilters = false,
  zoneId, // <-- Add this prop
}) => (
  <div className="p-8 text-center">
    <div className="text-disabledTextColor mb-4">
      <MapPinIcon className="h-12 w-12 mx-auto mb-4" />
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No pastures found</h3>
        <p className="text-disabledTextColor mb-4">
          No pastures match your current filters. Try adjusting your search criteria.
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No pastures yet</h3>
        {/* Only render subtitle if zoneId is NOT present */}
        {!zoneId && (
          <p className="text-disabledTextColor mb-4">
            Create your first pasture to start managing your grazing areas
          </p>
        )}
        {onAddPasture && (
          <ButtonFromTheme
            onClick={onAddPasture}
            size="md"
            className="mx-auto"
          >
            + Add Your First Pasture
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);

export default EmptyPastureState;
