import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import PageHeader from 'components/shared/PageHeader';

interface EventPageHeaderProps {
  teamSlug: string;
  onAddEvent: () => void;
<<<<<<< HEAD
  isBatchMode?: boolean; // Add prop
=======
>>>>>>> deployment-farm
}

const EventPageHeader: React.FC<EventPageHeaderProps> = ({
  teamSlug,
<<<<<<< HEAD
  onAddEvent,
  isBatchMode = false // Default to false
=======
  onAddEvent
>>>>>>> deployment-farm
}) => {
  return (
    <PageHeader
      title="Animal Events"
      backUrl={`/teams/${teamSlug}/manage`}
    >
<<<<<<< HEAD
      {!isBatchMode && (
        <ButtonFromTheme
          size="md"
          onClick={onAddEvent}
        >
          + Add New Event
        </ButtonFromTheme>
      )}
=======
      <ButtonFromTheme
        size="md"
        onClick={onAddEvent}
      >
        + Add New Event
      </ButtonFromTheme>
>>>>>>> deployment-farm
    </PageHeader>
  );
};

export default EventPageHeader;
