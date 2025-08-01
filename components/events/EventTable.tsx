import React from 'react';
import { Table } from 'components/shared/table/Table';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import EmptyEventState from './EmptyEventState';
<<<<<<< HEAD
import { ZoneGridPagination } from 'components/shared/ZoneGridPagination';
=======
import { ZoneGridPagination } from 'components/warehouseMap/MapView';
>>>>>>> deployment-farm

interface EventTableProps {
  events: any[];
  onEditEvent: (event: any) => void;
  onDeleteEvent: (id: string) => void;
  onAddEvent?: () => void;
  formatDate: (dateString: string) => string;
  primaryColor?: string;
  hasActiveFilters?: boolean;
  filtersDisabled?: boolean;
  // Add pagination props with proper typing
  meta?: {
    total: number;
    limit: number;
    offset: number;
  };
  onPageChange?: (page: number) => void;
  onLimitChange?: (limit: number) => void;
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
  meta,
  onPageChange,
  onLimitChange,
}) => {
  const cols = [
    'Date',
    'Type',
    'Animal',
<<<<<<< HEAD
    // 'Pasture', // Removed
    'Notes',
    'Cost',
    'Batch ID',
=======
    'Pasture',
    'Notes',
    'Cost',
>>>>>>> deployment-farm
    'Actions'
  ];

  // Calculate pagination values with proper null checks
  const totalPages = meta && meta.limit ? Math.ceil(meta.total / meta.limit) : 0;
  const currentPage = meta && meta.limit ? Math.floor(meta.offset / meta.limit) + 1 : 1;

<<<<<<< HEAD
  // Prepare table body for Table component, now with batchId column
=======
  // Prepare table body for Table component
>>>>>>> deployment-farm
  const body = events.map((event: any) => ({
    id: event.id,
    cells: [
      { text: formatDate(event.eventDate) },
      { text: event.eventType },
      { text: event.animal?.name || event.animalId || '-' },
<<<<<<< HEAD
      // { text: event.pasture?.name || event.pastureId || '-' }, // Removed
      { text: event.notes || '-' },
      { text: event.cost != null ? `$${event.cost}` : '-' },
      { text: event.batchEvent && event.batchEvent.id ? event.batchEvent.id : '' },
=======
      { text: event.pasture?.name || event.pastureId || '-' },
      { text: event.notes || '-' },
      { text: event.cost != null ? `$${event.cost}` : '-' },
>>>>>>> deployment-farm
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

      {/* Pagination controls - only show if meta data is provided and there's more than one page */}
      {meta && totalPages > 1 && onPageChange && (
        <div className="flex justify-end w-full mt-4">
          <ZoneGridPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            primaryColor={primaryColor || "#17355D"}
          />
        </div>
      )}

      {/* Data count display with items per page selector */}
      {meta && meta.total > 0 && (
        <div className="text-sm text-textColor mt-3">
          Showing {meta.offset + 1}-{Math.min(meta.offset + meta.limit, meta.total)} of {meta.total} events
          {onLimitChange && (
            <select
              value={meta.limit}
              onChange={(e) => onLimitChange(parseInt(e.target.value))}
              className="ml-4 select select-xs bg-backgroundColor dark:bg-surfaceColor border border-borderColor text-textColor dark:text-textColor rounded-md"
            >
              <option value="10">10 per page</option>
              <option value="20">20 per page</option>
              <option value="50">50 per page</option>
              <option value="100">100 per page</option>
            </select>
          )}
        </div>
      )}
    </div>
  );
};

export default EventTable;