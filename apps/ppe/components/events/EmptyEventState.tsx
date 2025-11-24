
import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import { TbCalendarEvent } from 'react-icons/tb';

interface EmptyEventStateProps {
  onAddEvent?: () => void;
  primaryColor?: string;
  hasFilters?: boolean;
}

const EmptyEventState: React.FC<EmptyEventStateProps> = ({ onAddEvent, primaryColor, hasFilters = false }) => (
  <div className="p-8 text-center">
    <div className="text-headerColor mb-4">
      <TbCalendarEvent className="h-12 w-12 mx-auto mb-4" strokeWidth={1.5} />
    </div>
    {hasFilters ? (
      <>
        <h3 className="text-lg font-medium text-textColor mb-2">No events found</h3>
        <p className="text-disabledTextColor mb-4">
          No events match your current filters. Try adjusting your search criteria or{' '}
          {onAddEvent && (
            <button
              onClick={onAddEvent}
              className="hover:underline cursor-pointer font-medium transition-colors duration-200"
              style={{ color: primaryColor || '#17355D' }}
            >
              add a new event
            </button>
          )}
        </p>
      </>
    ) : (
      <>
        <h3 className="text-lg font-medium text-headerColor mb-2">No events yet</h3>
        <p className="text-textColor mb-4">
          Create your first event to start tracking animal activities
        </p>
        {onAddEvent && (
          <ButtonFromTheme
            onClick={onAddEvent}
            size="md"
            className="mx-auto"
          >
            + Add Your First Event
          </ButtonFromTheme>
        )}
      </>
    )}
  </div>
);

export default EmptyEventState;
