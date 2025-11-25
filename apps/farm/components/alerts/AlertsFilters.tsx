import React, { useState, useRef, useEffect } from 'react';
import Calendar from '@/components/shared/calendar';
import { XMarkIcon, CalendarIcon, MapPinIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline';
import classNames from 'classnames';
import { DateRange } from '@saas-monorepo/core';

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

interface AlertsFiltersProps {
  startDate: Date | null;
  endDate: Date | null;
  selectedLocation: string | null;
  selectedZone: string | null;
  selectedStatus: string | null;
  selectedSeverity: string | null;
  activeTab: string | null;
  locations: Location[];
  sortedStatuses: Status[];
  severities: string[];
  primaryColor: string;
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  onLocationChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onZoneChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onStatusChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onSeverityChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onResetFilters: () => void;
  formatDateForDisplay: (date: Date) => string;
}

const AlertsFilters: React.FC<AlertsFiltersProps> = ({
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
  formatDateForDisplay,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const dropdownRefs = {
    calendar: useRef<HTMLDivElement>(null),
    location: useRef<HTMLDivElement>(null),
    severity: useRef<HTMLDivElement>(null),
  };

  // Handle date range changes - always use range mode
  const handleDateRangeChange = (dateRange : DateRange) => {
    onStartDateChange(dateRange.startDate);
    onEndDateChange(dateRange.endDate);
    setOpenDropdown(null);
  };

  // Format date range for display
  const formatDateRangeForDisplay = (dateRange: any) => {
    if (!dateRange || !dateRange.startDate || !dateRange.endDate) return 'Select date range';
    return `${formatDateForDisplay(dateRange.startDate)} - ${formatDateForDisplay(dateRange.endDate)}`;
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const isClickInsideAnyDropdown = Object.values(dropdownRefs).some(ref => 
        ref.current && ref.current.contains(event.target as Node)
      );
      
      if (!isClickInsideAnyDropdown) {
        setOpenDropdown(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleDropdown = (dropdown: string) => {
    setOpenDropdown(openDropdown === dropdown ? null : dropdown);
  };

  const hasActiveFilters = startDate || endDate || selectedLocation || selectedZone || selectedSeverity;

  return (
    <div className="flex items-center gap-2">
      {/* Calendar Filter - Just Icon - Force Range Mode */}
      <div className="relative" ref={dropdownRefs.calendar}>
        <button
          onClick={() => toggleDropdown('calendar')}
          className={classNames(
            "p-2 rounded-md transition-colors duration-200",
            startDate || endDate
              ? "text-blue-700 dark:text-blue-400"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          )}
          title="Date Range Filter"
        >
          <CalendarIcon className="w-5 h-5" />
        </button>

        {openDropdown === 'calendar' && (
          <div className="absolute top-12 right-0 z-50">
            <Calendar
              selectedDateRange={startDate && endDate ? { startDate, endDate } : undefined}
              onDateRangeChange={handleDateRangeChange}
              formatDateForDisplay={formatDateRangeForDisplay}
              backgroundColor={primaryColor || 'blue-600'}
              textColor="white"
              enableRangeSelection={true}
              showButton={false}
            />
          </div>
        )}
      </div>

      {/* Location Filter - Just Icon */}
      <div className="relative" ref={dropdownRefs.location}>
        <button
          onClick={() => toggleDropdown('location')}
          className={classNames(
            "p-2 rounded-md transition-colors duration-200",
            selectedLocation || selectedZone
              ? "text-green-700 dark:text-green-400"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          )}
          title="Location Filter"
        >
          <MapPinIcon className="w-5 h-5" />
        </button>

        {openDropdown === 'location' && (
          <div className="absolute top-12 right-0 z-50 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 max-h-80 overflow-y-auto">
            <div className="p-2">
              <button
                onClick={() => {
                  onLocationChange({ target: { value: '' } } as any);
                  setOpenDropdown(null);
                }}
                className={classNames(
                  "block w-full text-left px-3 py-2 text-sm rounded-md transition-colors",
                  !selectedLocation && !selectedZone
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                )}
              >
                All Locations
              </button>
              
              {locations.map((location) => (
                <div key={location.id}>
                  <button
                    onClick={() => {
                      onLocationChange({ target: { value: location.id } } as any);
                      setOpenDropdown(null);
                    }}
                    className={classNames(
                      "block w-full text-left px-3 py-2 text-sm rounded-md transition-colors font-medium",
                      selectedLocation === location.id && !selectedZone
                        ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                    )}
                  >
                    {location.name} (All Zones)
                  </button>
                  
                  {location.zones.map((zone) => (
                    <button
                      key={zone.id}
                      onClick={() => {
                        onLocationChange({ target: { value: zone.id } } as any);
                        setOpenDropdown(null);
                      }}
                      className={classNames(
                        "block w-full text-left px-6 py-2 text-sm rounded-md transition-colors",
                        selectedZone === zone.id
                          ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                          : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700"
                      )}
                    >
                      {zone.name}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Severity Filter - Just Icon */}
      <div className="relative" ref={dropdownRefs.severity}>
        <button
          onClick={() => toggleDropdown('severity')}
          className={classNames(
            "p-2 rounded-md transition-colors duration-200",
            selectedSeverity
              ? "text-orange-700 dark:text-orange-400"
              : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          )}
          title="Severity Filter"
        >
          <ExclamationTriangleIcon className="w-5 h-5" />
        </button>

        {openDropdown === 'severity' && (
          <div className="absolute top-12 right-0 z-50 w-48 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
            <div className="p-2">
              <button
                onClick={() => {
                  onSeverityChange({ target: { value: '' } } as any);
                  setOpenDropdown(null);
                }}
                className={classNames(
                  "block w-full text-left px-3 py-2 text-sm rounded-md transition-colors",
                  !selectedSeverity
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                    : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                )}
              >
                All Severities
              </button>
              
              {severities && severities.map((severity) => (
                <button
                  key={severity}
                  onClick={() => {
                    onSeverityChange({ target: { value: severity } } as any);
                    setOpenDropdown(null);
                  }}
                  className={classNames(
                    "block w-full text-left px-3 py-2 text-sm rounded-md transition-colors",
                    selectedSeverity === severity
                      ? "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400"
                      : "text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                  )}
                >
                  {severity}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Reset Button (only show if there are active filters) */}
      {hasActiveFilters && (
        <button
          onClick={onResetFilters}
          className="p-2 rounded-md text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300 transition-colors duration-200"
          title="Reset Filters"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default AlertsFilters;
