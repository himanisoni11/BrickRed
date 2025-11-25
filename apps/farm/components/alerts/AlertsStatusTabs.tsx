import React from 'react';
import classNames from 'classnames';
import AlertsFilters from './AlertsFilters';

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
  color?: string;
}

interface Stats {
  _totalAlerts?: number;
  _statusCounts?: Record<string, number>;
  [key: string]: any;
}

interface AlertsStatusTabsProps {
  activeTab: string;
  sortedStatuses: Status[];
  stats: Stats;
  total: number;
  primaryColor: string;
  handleTabChange: (tabId: string) => void;
  startDate: Date | null;
  endDate: Date | null;
  selectedLocation: string | null;
  selectedZone: string | null;
  selectedStatus: string | null;
  selectedSeverity: string | null;
  locations: Location[];
  severities: string[];
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  onLocationChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onZoneChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onStatusChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onSeverityChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  onResetFilters: () => void;
  formatDateForDisplay: (date: Date) => string;
}

const AlertsStatusTabs: React.FC<AlertsStatusTabsProps> = ({
  activeTab,
  sortedStatuses,
  stats,
  total,
  primaryColor,
  handleTabChange,
  startDate,
  endDate,
  selectedLocation,
  selectedZone,
  selectedStatus,
  selectedSeverity,
  locations,
  severities,
  onStartDateChange,
  onEndDateChange,
  onLocationChange,
  onZoneChange,
  onStatusChange,
  onSeverityChange,
  onResetFilters,
  formatDateForDisplay,
}) => (
  <div className="bg-white dark:bg-gray-900">
    <div className="flex items-center justify-between px-4">
      {/* Status Tabs */}
      <nav className="flex space-x-8 overflow-x-auto scrollbar-hide">
        <button
          className={classNames(
            activeTab === 'all'
              ? 'border-b-2 text-gray-900 dark:text-white font-medium'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-300',
            'whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm'
          )}
          onClick={() => handleTabChange('all')}
          style={activeTab === 'all' ? { borderColor: primaryColor || '#3B82F6' } : {}}
        >
          All Alerts
          <span
            className="ml-2 text-xs font-medium align-middle"
            style={{ color: primaryColor || '#3B82F6' }}
          >
            ({(stats._totalAlerts !== undefined) ? stats._totalAlerts : total})
          </span>
        </button>
        {sortedStatuses.map((status) => {
          let count = 0;
          if (stats._statusCounts && typeof stats._statusCounts === 'object') {
            count = stats._statusCounts[status.id] || 0;
          }
          return (
            <button
              key={status.id}
              className={classNames(
                activeTab === status.id
                  ? 'border-b-2 font-medium'
                  : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-300',
                'whitespace-nowrap py-3 px-1 border-b-2 text-sm'
              )}
              onClick={() => handleTabChange(status.id)}
              style={{
                borderColor: activeTab === status.id ? (status.color || '#3B82F6') : 'transparent',
                color: activeTab === status.id 
                  ? status.color || (primaryColor || '#3B82F6') 
                  : undefined
              }}
            >
              {status.name}
              <span
                className="ml-2 text-xs font-medium align-middle"
                style={{ color: status.color || '#3B82F6' }}
              >
                ({count})
              </span>
            </button>
          );
        })}
      </nav>

      {/* Filter Icons on the Right */}
      <div className="flex-shrink-0 py-3">
        <AlertsFilters
          startDate={startDate}
          endDate={endDate}
          selectedLocation={selectedLocation}
          selectedZone={selectedZone}
          selectedStatus={selectedStatus}
          selectedSeverity={selectedSeverity}
          activeTab={activeTab}
          locations={locations}
          sortedStatuses={sortedStatuses}
          severities={severities}
          primaryColor={primaryColor}
          onStartDateChange={onStartDateChange}
          onEndDateChange={onEndDateChange}
          onLocationChange={onLocationChange}
          onZoneChange={onZoneChange}
          onStatusChange={onStatusChange}
          onSeverityChange={onSeverityChange}
          onResetFilters={onResetFilters}
          formatDateForDisplay={formatDateForDisplay}
        />
      </div>
    </div>
  </div>
);

export default AlertsStatusTabs;
