import React from 'react';
import { format } from 'date-fns';
import { Incident } from './index';
import { ZoneGridPagination } from '../warehouseMap/MapView';

interface IncidentsListProps {
  incidents: Incident[];
  selectedIncidentId: string | null;
  onSelectIncident: (id: string) => void;
  isLoading: boolean;
  error: any;
}

export const IncidentsList: React.FC<IncidentsListProps> = ({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  isLoading,
  error,
}) => {
  const INCIDENTS_PER_PAGE = 6;
  const [page, setPage] = React.useState(1);
  const totalPages = Math.ceil(incidents.length / INCIDENTS_PER_PAGE);
  const paginatedIncidents = incidents.slice((page - 1) * INCIDENTS_PER_PAGE, page * INCIDENTS_PER_PAGE);

  if (isLoading) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-500 dark:text-gray-400">Loading incidents...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 text-center">
        <p className="text-red-500">Error loading incidents: {error.message}</p>
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="p-4 text-center">
        <p className="text-gray-500 dark:text-gray-400">No incidents found.</p>
      </div>
    );
  }

  return (
    <>
      <ul className="">
        {paginatedIncidents.map((incident) => (
          <li
            key={incident.id}
            className={`px-4 py-3 cursor-pointer rounded-md mb-3 transition-colors ${
              selectedIncidentId === incident.id
                ? 'bg-backgroundColor border border-borderColor'
                : ''
            }`}
            style={{
              backgroundColor: selectedIncidentId === incident.id ? undefined : 'var(--surface-color)',
            }}
            onClick={() => onSelectIncident(incident.id)}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--hover-color)')}
            onMouseOut={(e) =>
              (e.currentTarget.style.backgroundColor =
                selectedIncidentId === incident.id ? '' : 'var(--surface-color)')
            }
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                {incident.title}
              </p>
            </div>
            <div className="mt-1">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                {format(new Date(incident.dateReported), 'MMM d, yyyy')}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {incident.location}
              </p>
            </div>
          </li>
        ))}
      </ul>
      {totalPages > 1 && (
        <div className="flex justify-center w-full mt-4">
          <ZoneGridPagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
            primaryColor="#17355D"
          />
        </div>
      )}
    </>
  );
};
