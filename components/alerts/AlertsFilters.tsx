import React from 'react';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import Calendar from '@/components/shared/calendar';
import { XMarkIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';

const AlertsFilters = ({
  startDate,
  endDate,
  selectedLocation,
  selectedZone,
  selectedStatus,
  selectedSeverity,
  activeTab,
  locations,
  sortedStatuses,
  severities,
  primaryColor,
  onStartDateChange,
  onEndDateChange,
  onLocationChange,
  onZoneChange,
  onStatusChange,
  onSeverityChange,
  onResetFilters,
  onApplyFilters,
  formatDateForDisplay,
}) => (
  <div>
    <h3 className="text-lg font-medium mb-5 text-headerColor">Filter Alerts</h3>
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {/* Date Range Section */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-textColor border-b border-borderColor pb-1">Date Range</h4>
        <div>
          <label className="block text-sm font-medium text-textColor mb-1">Start Date</label>
          <Calendar
            selectedDate={startDate || new Date()}
            onDateChange={onStartDateChange}
            formatDateForDisplay={formatDateForDisplay}
            backgroundColor={primaryColor || 'blue-600'}
            textColor="white"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-textColor mb-1">End Date</label>
          <Calendar
            selectedDate={endDate || new Date()}
            onDateChange={onEndDateChange}
            formatDateForDisplay={formatDateForDisplay}
            backgroundColor={primaryColor || 'blue-600'}
            textColor="white"
          />
        </div>
      </div>
      {/* Location and Zone Section */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-textColor border-b border-borderColor pb-1">Location</h4>
        <div>
          <label className="block text-sm font-medium text-textColor mb-1">Facility</label>
          <select
            value={selectedLocation}
            onChange={onLocationChange}
            className="block w-full rounded-md border-borderColor shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-surfaceColor text-textColor sm:text-sm transition-colors duration-150 hover:bg-hoverColor"
          >
            <option value="">All Facilities</option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>{location.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Zone</label>
          <select
            value={selectedZone}
            onChange={onZoneChange}
            disabled={!selectedLocation}
            className="block w-full rounded-md border-borderColor shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-surfaceColor text-textColor sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150 hover:bg-hoverColor"
          >
            <option value="">All Zones</option>
            {selectedLocation && locations.find(loc => loc.id === selectedLocation)?.zones.map((zone) => (
              <option key={zone.id} value={zone.id}>{zone.name}</option>
            ))}
          </select>
          {!selectedLocation && (
            <p className="mt-1 text-xs text-textColor">Select a facility first</p>
          )}
        </div>
      </div>
      {/* Status and Severity Section */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-1">Classification</h4>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
          <select
            value={selectedStatus}
            onChange={onStatusChange}
            className="block w-full rounded-md border-borderColor shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-surfaceColor text-textColor sm:text-sm transition-colors duration-150 hover:bg-hoverColor"
            disabled={activeTab !== 'all'}
          >
            <option value="">All Statuses</option>
            {sortedStatuses.map((status) => (
              <option key={status.id} value={status.id}>{status.name}</option>
            ))}
          </select>
          {activeTab !== 'all' && (
            <p className="mt-1 text-xs text-textColor">Status filter is applied from tabs</p>
          )}
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Severity</label>
          <select
            value={selectedSeverity}
            onChange={onSeverityChange}
            className="block w-full rounded-md border-borderColor shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-surfaceColor text-textColor sm:text-sm transition-colors duration-150 hover:bg-hoverColor"
          >
            <option value="">All Severities</option>
            {severities && severities.map((severity) => (
              <option key={severity} value={severity}>{severity}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
    <div className="mt-6 flex justify-end space-x-3 border-t border-gray-200 dark:border-gray-700 pt-4">
      <button
        onClick={onResetFilters}
        type="button"
        className="inline-flex items-center px-4 py-2 border border-borderColor shadow-sm text-sm font-medium rounded-md text-textColor bg-surfaceColor hover:bg-hoverColor focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
      >
        Reset Filters
      </button>
      <ButtonFromTheme onClick={onApplyFilters}>Apply Filters</ButtonFromTheme>
    </div>
  </div>
);

export default AlertsFilters;
