import React from 'react';
import classNames from 'classnames';

const AlertsStatusTabs = ({
  activeTab,
  sortedStatuses,
  stats,
  total,
  primaryColor,
  handleTabChange,
}) => (
  <div className="border-b border-gray-200 dark:border-gray-700">
    <nav className="-mb-px flex space-x-8 overflow-x-auto scrollbar-hide">
      <button
        className={classNames(
          activeTab === 'all'
            ? 'border-b-2 text-gray-900 dark:text-white font-medium'
            : 'border-transparent text-gray-500 dark:text-gray-400 hover:border-gray-300 hover:text-gray-700 dark:hover:text-gray-300',
          'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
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
              'whitespace-nowrap py-4 px-1 border-b-2 text-sm'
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
  </div>
);

export default AlertsStatusTabs;
