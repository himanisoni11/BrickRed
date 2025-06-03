import React from 'react';
import { format } from 'date-fns';
import { Incident } from './index';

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
    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
      {incidents.map((incident) => (
        <li
          key={incident.id}
          className={`px-4 py-3 cursor-pointer rounded-md mb-3 transition-colors ${
            selectedIncidentId === incident.id
              ? 'bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20'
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
  );
};
