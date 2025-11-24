import React from 'react';
import { format } from 'date-fns';
import { Incident } from './index';
import { ExclamationTriangleIcon, CheckCircleIcon } from '@heroicons/react/24/outline';

interface IncidentsListProps {
  incidents: Incident[];
  selectedIncidentId: string | null;
  onSelectIncident: (id: string) => void;
  isLoading: boolean;
  error: any;
  tenantType: string | null;
}

export const IncidentsList: React.FC<IncidentsListProps> = ({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  isLoading,
  error,
  tenantType,
}) => {
  // Get terminology based on tenant type
  const getViolationTerminology = () => {
    switch (tenantType) {
      case 'PPE':
        return {
          title: 'No PPE violations found',
          description: 'All workers are currently compliant with safety requirements.',
          incidents: 'PPE violation incidents'
        };
      case 'Farm':
        return {
          title: 'No livestock incidents found',
          description: 'All livestock monitoring is currently showing compliance.',
          incidents: 'livestock monitoring incidents'
        };
      default:
        return {
          title: 'No compliance violations found',
          description: 'All monitoring systems are currently showing compliance.',
          incidents: 'compliance violation incidents'
        };
    }
  };

  const terminology = getViolationTerminology();

  if (isLoading) {
    return (
      <div className="p-8 text-center">
        <div className="inline-flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-400"></div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Loading incidents...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center">
            <ExclamationTriangleIcon className="h-6 w-6 text-red-500 dark:text-red-400" />
          </div>
          <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-2">
            Unable to load incidents
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {error.message}
          </p>
        </div>
      </div>
    );
  }

  if (incidents.length === 0) {
    return (
      <div className="p-12 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-green-50 dark:bg-green-900/20 flex items-center justify-center">
            <CheckCircleIcon className="h-8 w-8 text-green-500 dark:text-green-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            {terminology.title}
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
            {terminology.description}
          </p>
          <div className="text-xs text-gray-400 dark:text-gray-500">
            Incidents will appear here when violations are detected by the monitoring system.
          </div>
        </div>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-gray-200 dark:divide-gray-700">
      {incidents.map((incident) => (
        <li
          key={incident.id}
          className={`px-4 py-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 ${
            selectedIncidentId === incident.id
              ? 'bg-blue-50 dark:bg-blue-900 dark:bg-opacity-20'
              : ''
          }`}
          onClick={() => onSelectIncident(incident.id)}
        >
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
              {incident.title}
            </p>
            <div className={`ml-2 flex-shrink-0 flex`}>
              <p
                className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                  incident.status === 'open'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:bg-opacity-30 dark:text-yellow-200'
                    : incident.status === 'investigating'
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:bg-opacity-30 dark:text-blue-200'
                    : 'bg-green-100 text-green-800 dark:bg-green-900 dark:bg-opacity-30 dark:text-green-200'
                }`}
              >
                {incident.status.charAt(0).toUpperCase() + incident.status.slice(1)}
              </p>
            </div>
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
