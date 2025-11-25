import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

interface Location {
  id: string;
  name: string;
  zones: Array<{
    id: string;
    name: string;
  }>;
}

interface Status {
  id: string;
  name: string;
}

interface AlertsActiveFiltersProps {
  startDate: Date | null;
  endDate: Date | null;
  selectedLocation: string | null;
  selectedZone: string | null;
  selectedStatus: string | null;
  selectedSeverity: string | null;
  activeTab: string | null;
  locations: Location[];
  statuses: Status[];
  formatDateForDisplay: (date: Date) => string;
  getSeverityColor: (severity: string) => string;
  removeFilter: (filterName: string) => void;
  resetFilters: () => void;
}

const AlertsActiveFilters: React.FC<AlertsActiveFiltersProps> = ({
  startDate,
  endDate,
  selectedLocation,
  selectedZone,
  selectedStatus,
  selectedSeverity,
  activeTab,
  locations,
  statuses,
  formatDateForDisplay,
  getSeverityColor,
  removeFilter,
  resetFilters,
}) => (
  (startDate || endDate || selectedLocation || selectedZone || (selectedStatus && activeTab === 'all') || selectedSeverity) && (
    <div className="flex flex-wrap items-center gap-2 py-3 px-4">
      <span className="text-xs text-gray-500 dark:text-gray-400">Active filters:</span>
      
      {(startDate || endDate) && (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md">
          {startDate && endDate 
            ? `${formatDateForDisplay(startDate)} - ${formatDateForDisplay(endDate)}`
            : startDate
            ? `From: ${formatDateForDisplay(startDate)}`
            : `To: ${formatDateForDisplay(endDate!)}`
          }
          <button 
            type="button" 
            onClick={() => {
              removeFilter('startDate');
              removeFilter('endDate');
            }} 
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-3 w-3" />
          </button>
        </span>
      )}
      
      {selectedLocation && (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md">
          {locations.find(loc => loc.id === selectedLocation)?.name || selectedLocation}
          <button 
            type="button" 
            onClick={() => removeFilter('location')} 
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-3 w-3" />
          </button>
        </span>
      )}
      
      {selectedZone && (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md">
          {locations.find(loc => loc.id === selectedLocation)?.zones.find(z => z.id === selectedZone)?.name || selectedZone}
          <button 
            type="button" 
            onClick={() => removeFilter('zone')} 
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-3 w-3" />
          </button>
        </span>
      )}
      
      {selectedStatus && activeTab === 'all' && (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md">
          {statuses?.find(s => s.id === selectedStatus)?.name || selectedStatus}
          <button 
            type="button" 
            onClick={() => removeFilter('status')} 
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-3 w-3" />
          </button>
        </span>
      )}
      
      {selectedSeverity && (
        <span className="inline-flex items-center gap-1 px-2 py-1 text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-md">
          {selectedSeverity}
          <button 
            type="button" 
            onClick={() => removeFilter('severity')} 
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            <XMarkIcon className="h-3 w-3" />
          </button>
        </span>
      )}
      
      <button 
        onClick={resetFilters} 
        className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 underline"
      >
        Clear all
      </button>
    </div>
  )
);

export default AlertsActiveFilters;
