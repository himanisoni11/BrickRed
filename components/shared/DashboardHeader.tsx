import React from 'react';
import Calendar, { DateRange } from './calendar';

interface DashboardHeaderProps {
  title: string;
  primaryColor: string;
  showDatePicker?: boolean;
  selectedDate?: Date;
  selectedDateRange?: DateRange;
  onDateChange?: (date: Date) => void;
  onDateRangeChange?: (dateRange: DateRange) => void;
  formattedDate?: string;
  currentTime?: string;
  enableRangeSelection?: boolean;
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  title,
  primaryColor,
  showDatePicker = false,
  selectedDate = new Date(),
  selectedDateRange,
  onDateChange,
  onDateRangeChange,
  formattedDate,
  currentTime,
  enableRangeSelection = false,
}) => {
  const formatDateForDisplay = (date: Date | DateRange) => {
    if (formattedDate) return formattedDate;

    if (typeof date === 'object' && 'startDate' in date) {
      // Date range formatting
      const startFormatted = date.startDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const endFormatted = date.endDate.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return `${startFormatted} - ${endFormatted}`;
    }

    // Single date formatting
    return (date as Date).toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div
      className="w-full py-4 px-4"
      style={{
        backgroundColor: primaryColor,
        height: '180px',
      }}
    >
      <div className="mx-auto">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-semibold text-white">{title}</h1>
          </div>

          <div className="flex items-center">
            {showDatePicker ? (
              <Calendar
                selectedDate={selectedDate}
                selectedDateRange={selectedDateRange}
                onDateChange={onDateChange || (() => {})}
                onDateRangeChange={onDateRangeChange}
                formatDateForDisplay={formatDateForDisplay}
                enableRangeSelection={enableRangeSelection}
                dropdownPosition="right"
              />
            ) : (
              currentTime && (
                <div className="text-white font-medium">
                  Today {formattedDate}, {currentTime}
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHeader;
