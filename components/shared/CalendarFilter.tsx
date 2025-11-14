import React, { useRef, useEffect, useState } from 'react';
import { CalendarIcon } from '@heroicons/react/24/outline';
import Calendar from '@/components/shared/calendar';
import classNames from 'classnames';

const CalendarFilter = ({
  startDate,
  endDate,
  onStartDateChange,
  onEndDateChange,
  formatDateForDisplay,
  primaryColor,
  className,
}: {
  startDate: Date | null;
  endDate: Date | null;
  onStartDateChange: (date: Date | null) => void;
  onEndDateChange: (date: Date | null) => void;
  formatDateForDisplay: (date: Date) => string;
  primaryColor?: string;
  className?: string;
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleDateRangeChange = (range: { startDate: Date; endDate: Date }) => {
    onStartDateChange(range.startDate);
    onEndDateChange(range.endDate);
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className={classNames(
          // shared control sizing: use px/py and text-sm to match other controls
          className ||
            'text-sm px-3 py-1 rounded-md transition-colors duration-200',
          startDate || endDate
            ? 'text-blue-700 dark:text-blue-400'
            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
        )}
        title="Date Range Filter"
      >
        <CalendarIcon className="w-5 h-5 inline-block mr-1" />
        {/* show a short label when a range is selected for accessibility */}
        <span className="sr-only">Date Range</span>
      </button>

      {open && (
        <div className="absolute top-12 right-0 z-50">
          <Calendar
            selectedDateRange={
              startDate && endDate ? { startDate, endDate } : undefined
            }
            onDateRangeChange={handleDateRangeChange}
            formatDateForDisplay={(range) => {
              if (
                range &&
                typeof range === 'object' &&
                'startDate' in range &&
                'endDate' in range
              ) {
                return `${formatDateForDisplay(range.startDate)} - ${formatDateForDisplay(range.endDate)}`;
              }
              return '';
            }}
            backgroundColor={primaryColor || 'blue-600'}
            textColor="white"
            enableRangeSelection
            showButton={false}
          />
        </div>
      )}
    </div>
  );
};

export default CalendarFilter;
