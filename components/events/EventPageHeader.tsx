import React from 'react';
import ButtonFromTheme from 'components/shared/ButtonFromTheme';
import PageHeader from 'components/shared/PageHeader';

interface EventPageHeaderProps {
  teamSlug: string;
  onAddEvent: () => void;
}

const EventPageHeader: React.FC<EventPageHeaderProps> = ({
  teamSlug,
  onAddEvent
}) => {
  return (
    <PageHeader
      title="Animal Events"
      backUrl={`/teams/${teamSlug}/manage`}
    >
      <ButtonFromTheme
        size="md"
        onClick={onAddEvent}
      >
        + Add New Event
      </ButtonFromTheme>
    </PageHeader>
  );
};

export default EventPageHeader;
