import { useTranslation } from 'next-i18next';
import { FaChartLine, FaTable } from 'react-icons/fa6';
import { IoFilter } from 'react-icons/io5';
import { HiOutlineRefresh } from 'react-icons/hi';
import ExportToCSVButton from '@/components/shared/ExportToCSVButton';
import classNames from 'classnames';
import DateFilterSection from './DateFilterSection';
import { DashboardFiltersProps } from '../types';
import CalendarFilter from '@/components/shared/CalendarFilter';

const DashboardFilters: React.FC<DashboardFiltersProps> = ({
  viewMode,
  setViewMode,
  showFilters,
  setShowFilters,
  selectedLocationId,
  handleLocationChange,
  handleRefresh,
  locations = [],
  dateFilterProps,
  theme,
}) => {
  const { t } = useTranslation('common');

  return (
    <div className="bg-surfaceColor rounded-lg shadow-sm mb-6">
      {/* Top controls bar - Always visible, minimal design */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between p-3 border-b border-gray-100 dark:border-gray-800">
        {/* Left side - View toggle */}
        <div className="flex flex-row flex-wrap items-center gap-2">
          <div className="inline-flex bg-shadowColor rounded-md p-0.5 text-sm">
            <button
              className={classNames(
                'px-3 py-1 rounded-md transition-colors',
                viewMode === 'chart'
                  ? 'bg-surfaceColor shadow-sm text-textColor'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              )}
              onClick={() => setViewMode('chart')}
              aria-label="Chart view"
            >
              <FaChartLine className="inline mr-1" />
              {t('chart')}
            </button>
            <button
              className={classNames(
                'px-3 py-1 rounded-md transition-colors',
                viewMode === 'table'
                  ? 'bg-surfaceColor shadow-sm text-textColor'
                  : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              )}
              onClick={() => setViewMode('table')}
              aria-label="Table view"
            >
              <FaTable className="inline mr-1" />
              {t('table')}
            </button>
          </div>

          {/* <button
            onClick={() => setShowFilters(!showFilters)}
            className={classNames(
              'text-sm px-3 py-1 rounded-md inline-flex items-center border border-borderColor transition-colors',
              showFilters
                ? 'bg-backgroundColor text-textColor hover:bg-hoverColor'
                : 'bg-surfaceColor text-textColor hover:bg-hoverColor'
            )}
            title={t('toggle_filters')}
            aria-label="Toggle filters"
            aria-expanded={showFilters}
          >
            <IoFilter className="mr-1" />
            {t('filters')}
          </button> */}

          {/* <CalendarFilter
            startDate={dateFilterProps.startDate}
            endDate={dateFilterProps.endDate}
            onStartDateChange={(date) => {
              if (date) dateFilterProps.setStartDate(date);
            }}
            onEndDateChange={(date) => {
              if (date) dateFilterProps.setEndDate(date);
            }}
            formatDateForDisplay={(date) => date.toLocaleDateString()} // or a custom function
            primaryColor={theme?.primaryColor || '#000'} // Assuming theme has a primaryColor field
          /> */}

          <div className="relative">
            <CalendarFilter
              startDate={dateFilterProps.startDate}
              endDate={dateFilterProps.endDate}
              onStartDateChange={(date) => {
                if (date) dateFilterProps.setStartDate(date);
              }}
              onEndDateChange={(date) => {
                if (date) dateFilterProps.setEndDate(date);
              }}
              formatDateForDisplay={(date) => date.toLocaleDateString()}
              primaryColor={theme?.primaryColor || '#000'}
            />

            {/* This absolutely targets and overrides the calendar popover position */}
            <style>
              {`
                .relative > div.absolute.top-12.right-0.z-50 {
                  left: 0 !important;
                  right: auto !important;
                }
              `}
            </style>
          </div>
        </div>

        {/* Right side - Location and actions */}
        <div className="flex flex-row flex-wrap items-center gap-2 mt-2 md:mt-0">
          <select
            value={selectedLocationId}
            onChange={handleLocationChange}
            className="text-sm bg-backgroundColor text-textColor border border-borderColor rounded-md py-1 pl-2 pr-8 hover:bg-hoverColor focus:ring-1 focus:ring-gray-200 dark:focus:ring-gray-700 transition-colors"
            aria-label="Select location"
          >
            <option value="all" className="border-b border-borderColor">
              {t('all_locations')}
            </option>
            {locations.map((location) => (
              <option
                key={location.id}
                value={location.id}
                className="border-b border-borderColor"
              >
                {location.name}
              </option>
            ))}
          </select>

          {/* <button
            onClick={handleRefresh}
            className="text-sm px-2 py-2 rounded-md bg-backgroundColor text-textColor border border-borderColor hover:bg-hoverColor transition-colors"
            title={t('refresh_data')}
            aria-label="Refresh data"
          >
            <HiOutlineRefresh />
          </button> */}

          <ExportToCSVButton filters={dateFilterProps.filters} />
        </div>
      </div>

      {/* Date Filter Section */}
      <div className="bg-surfaceColor px-4 py-3">
        <DateFilterSection {...dateFilterProps} />
      </div>
    </div>
  );
};

export default DashboardFilters;
