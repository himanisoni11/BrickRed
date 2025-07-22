import React from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';

const AlertsActiveFilters = ({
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
    <div className="bg-gray-50 dark:bg-gray-800 p-4 mb-6 rounded-md border border-gray-200 dark:border-gray-700">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-gray-800 dark:text-gray-200">Filters:</span>
        {startDate && (
          <span className="inline-flex items-center rounded-md py-1 px-2 text-sm font-medium bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
            From: {formatDateForDisplay(startDate)}
            <button type="button" onClick={() => removeFilter('startDate')} className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-blue-600 hover:bg-blue-200 hover:text-blue-800 dark:text-blue-300 dark:hover:bg-blue-800 dark:hover:text-blue-100">
              <span className="sr-only">Remove start date filter</span>
              <XMarkIcon className="h-3 w-3" />
            </button>
          </span>
        )}
        {endDate && (
          <span className="inline-flex items-center rounded-md py-1 px-2 text-sm font-medium bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800">
            To: {formatDateForDisplay(endDate)}
            <button type="button" onClick={() => removeFilter('endDate')} className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-blue-600 hover:bg-blue-200 hover:text-blue-800 dark:text-blue-300 dark:hover:bg-blue-800 dark:hover:text-blue-100">
              <span className="sr-only">Remove end date filter</span>
              <XMarkIcon className="h-3 w-3" />
            </button>
          </span>
        )}
        {selectedLocation && (
          <span className="inline-flex items-center rounded-md py-1 px-2 text-sm font-medium bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-200 border border-green-200 dark:border-green-800">
            Facility: {locations.find(loc => loc.id === selectedLocation)?.name || selectedLocation}
            <button type="button" onClick={() => removeFilter('location')} className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-green-600 hover:bg-green-200 hover:text-green-800 dark:text-green-300 dark:hover:bg-green-800 dark:hover:text-green-100">
              <span className="sr-only">Remove location filter</span>
              <XMarkIcon className="h-3 w-3" />
            </button>
          </span>
        )}
        {selectedZone && (
          <span className="inline-flex items-center rounded-md py-1 px-2 text-sm font-medium bg-green-50 text-green-700 dark:bg-green-900 dark:text-green-200 border border-green-200 dark:border-green-800">
            Zone: {locations.find(loc => loc.id === selectedLocation)?.zones.find(z => z.id === selectedZone)?.name || selectedZone}
            <button type="button" onClick={() => removeFilter('zone')} className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-green-600 hover:bg-green-200 hover:text-green-800 dark:text-green-300 dark:hover:bg-green-800 dark:hover:text-green-100">
              <span className="sr-only">Remove zone filter</span>
              <XMarkIcon className="h-3 w-3" />
            </button>
          </span>
        )}
        {selectedStatus && activeTab === 'all' && (
          <span className="inline-flex items-center rounded-md py-1 px-2 text-sm font-medium bg-purple-50 text-purple-700 dark:bg-purple-900 dark:text-purple-200 border border-purple-200 dark:border-purple-800">
            Status: {statuses?.find(s => s.id === selectedStatus)?.name || selectedStatus}
            <button type="button" onClick={() => removeFilter('status')} className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full text-purple-600 hover:bg-purple-200 hover:text-purple-800 dark:text-purple-300 dark:hover:bg-purple-800 dark:hover:text-purple-100">
              <span className="sr-only">Remove status filter</span>
              <XMarkIcon className="h-3 w-3" />
            </button>
          </span>
        )}
        {selectedSeverity && (
          <span className="inline-flex items-center rounded-md py-1 px-2 text-sm font-medium"
            style={{ 
              backgroundColor: `${getSeverityColor(selectedSeverity)}15`,
              color: getSeverityColor(selectedSeverity),
              borderColor: `${getSeverityColor(selectedSeverity)}30`
            }}
          >
            Severity: {selectedSeverity}
            <button type="button" onClick={() => removeFilter('severity')} className="ml-1.5 inline-flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full hover:bg-opacity-20" style={{ color: getSeverityColor(selectedSeverity) }}>
              <span className="sr-only">Remove severity filter</span>
              <XMarkIcon className="h-3 w-3" />
            </button>
          </span>
        )}
        <button onClick={resetFilters} className="ml-auto text-sm text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200 underline">
          Clear all filters
        </button>
      </div>
    </div>
  )
);

export default AlertsActiveFilters;
