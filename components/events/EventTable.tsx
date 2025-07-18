import React from 'react';
import { Table } from 'components/shared/table/Table';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import EmptyEventState from './EmptyEventState';

interface EventTableProps {
  events: any[];
  onEditEvent: (event: any) => void;
  onDeleteEvent: (id: string) => void;
  onAddEvent?: () => void;
  formatDate: (dateString: string) => string;
  primaryColor?: string;
  hasActiveFilters?: boolean;
  filtersDisabled?: boolean;
}

const EventTable: React.FC<EventTableProps> = ({
  events,
  onEditEvent,
  onDeleteEvent,
  onAddEvent,
  formatDate,
  primaryColor,
  hasActiveFilters = false,
  filtersDisabled = false,
}) => {
  const cols = [
    'Date',
    'Type',
    'Animal',
    'Pasture',
    'Notes',
    'Cost',
    'Actions'
  ];

  // Prepare table body for Table component
  const body = events.map((event: any) => ({
    id: event.id,
    cells: [
      { text: formatDate(event.eventDate) },
      { text: event.eventType },
      { text: event.animal?.name || event.animalId || '-' },
      { text: event.pasture?.name || event.pastureId || '-' },
      { text: event.notes || '-' },
      { text: event.cost != null ? `$${event.cost}` : '-' },
      {
        actions: [
          {
            text: 'Edit',
            icon: <PencilIcon className="h-4 w-4" />,
            onClick: () => onEditEvent(event)
          },
          {
            text: 'Delete',
            icon: <TrashIcon className="h-4 w-4" />,
            onClick: () => onDeleteEvent(event.id),
            destructive: true
          }
        ]
      }
    ]
  }));

  return (
    <div>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="bg-white dark:bg-surfaceColor border border-borderColor rounded-[20px] overflow-hidden">
          <div className="p-0">
            {events.length > 0 ? (
              <Table 
                cols={cols}
                body={body}
                showDropdown={false}
              />
            ) : (
              <EmptyEventState onAddEvent={onAddEvent} primaryColor={primaryColor} hasFilters={hasActiveFilters} />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EventTable;
