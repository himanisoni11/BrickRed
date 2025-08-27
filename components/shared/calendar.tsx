import React, { useRef, useState, useEffect } from 'react';
import { FiCalendar, FiChevronDown } from 'react-icons/fi';
import classNames from 'classnames';

interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  isInRange?: boolean;
  isRangeStart?: boolean;
  isRangeEnd?: boolean;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

interface CalendarProps {
  selectedDate?: Date;
  selectedDateRange?: DateRange;
  onDateChange?: (date: Date) => void;
  onDateRangeChange?: (dateRange: DateRange) => void;
  formatDateForDisplay: (date: Date | DateRange) => string;
  backgroundColor?: string;
  textColor?: string;
  enableRangeSelection?: boolean; // When true, forces range mode
  showButton?: boolean; // New prop to control button display, defaults to true
  dropdownPosition?: 'left' | 'right'; // Control dropdown positioning
}

const Calendar: React.FC<CalendarProps> = ({
  selectedDate,
  selectedDateRange,
  onDateChange,
  onDateRangeChange,
  formatDateForDisplay,
  backgroundColor,
  textColor,
  enableRangeSelection = false,
  showButton = true, // Default to true for backward compatibility
  dropdownPosition = 'left', // Default to left positioning
}) => {
  const [isDatePickerVisible, setIsDatePickerVisible] = useState(false);
  // Only force range mode when enableRangeSelection is true, otherwise allow toggle
  const [isRangeMode, setIsRangeMode] = useState(enableRangeSelection || false);
  const [tempRangeStart, setTempRangeStart] = useState<Date | null>(null);
  const [viewedMonth, setViewedMonth] = useState(() => {
    // Initialize with current date or selectedDate/selectedDateRange
    if (isRangeMode && selectedDateRange) {
      return new Date(selectedDateRange.startDate);
    }
    return selectedDate ? new Date(selectedDate) : new Date();
  });
  
  const datePickerRef = useRef<HTMLDivElement>(null);

  const handleCalendarClick = () => {
    const currentDate = isRangeMode && selectedDateRange ? selectedDateRange.startDate : selectedDate || new Date();
    setViewedMonth(new Date(currentDate));
    setIsDatePickerVisible(!isDatePickerVisible);
  };

  const generateCalendarDays = (date: Date): CalendarDay[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: CalendarDay[] = [];

    const firstDayOfWeek = firstDay.getDay();
    for (let i = firstDayOfWeek; i > 0; i--) {
      const prevMonthDay = new Date(year, month, 1 - i);
      days.push(createCalendarDay(prevMonthDay, false));
    }
    
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const currentDate = new Date(year, month, i);
      days.push(createCalendarDay(currentDate, true));
    }
    
    const lastDayOfWeek = lastDay.getDay();
    for (let i = 1; i < 7 - lastDayOfWeek; i++) {
      const nextMonthDay = new Date(year, month + 1, i);
      days.push(createCalendarDay(nextMonthDay, false));
    }
    
    return days;
  };

  const createCalendarDay = (date: Date, isCurrentMonth: boolean): CalendarDay => {
    const today = new Date();
    const isToday = isSameDay(date, today);
    
    if (isRangeMode && selectedDateRange) {
      const isRangeStart = isSameDay(date, selectedDateRange.startDate);
      const isRangeEnd = isSameDay(date, selectedDateRange.endDate);
      const isInRange = date >= selectedDateRange.startDate && date <= selectedDateRange.endDate;
      
      return {
        date,
        isCurrentMonth,
        isToday,
        isSelected: isRangeStart || isRangeEnd,
        isInRange,
        isRangeStart,
        isRangeEnd,
      };
    }
    
    return {
      date,
      isCurrentMonth,
      isToday,
      isSelected: selectedDate ? isSameDay(date, selectedDate) : false,
    };
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const prevMonth = () => {
    setViewedMonth(
      new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() - 1, 1)
    );
  };

  const nextMonth = () => {
    setViewedMonth(
      new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() + 1, 1)
    );
  };

  const handleDateSelect = (date: Date) => {
    if (isRangeMode) {
      if (!tempRangeStart) {
        // Start new range selection
        setTempRangeStart(date);
      } else {
        // Complete range selection
        const startDate = tempRangeStart <= date ? tempRangeStart : date;
        const endDate = tempRangeStart <= date ? date : tempRangeStart;
        
        if (onDateRangeChange) {
          onDateRangeChange({ startDate, endDate });
        }
        setTempRangeStart(null);
        if (showButton) {
          setIsDatePickerVisible(false);
        }
      }
    } else {
      if (onDateChange) {
        onDateChange(date);
      }
      if (showButton) {
        setIsDatePickerVisible(false);
      }
    }
  };

  const handleModeToggle = () => {
    // Don't allow mode toggle if enableRangeSelection is true
    if (enableRangeSelection) return;
    
    setIsRangeMode(!isRangeMode);
    setTempRangeStart(null);
    
    // If switching to single date mode and we have a range, use the start date
    if (isRangeMode && selectedDateRange && onDateChange) {
      onDateChange(selectedDateRange.startDate);
    }
    
    // If switching to range mode and we have a single date, create a default range
    if (!isRangeMode && selectedDate && onDateRangeChange) {
      const endDate = new Date(selectedDate);
      endDate.setDate(endDate.getDate() + 6); // Default 7-day range
      onDateRangeChange({ startDate: selectedDate, endDate });
    }
  };

  const getDisplayValue = () => {
    if (isRangeMode && selectedDateRange) {
      return formatDateForDisplay(selectedDateRange);
    }
    // Always show selectedDate or today if no date is selected and not in forced range mode
    if (!enableRangeSelection) {
      const dateToDisplay = selectedDate || new Date();
      return formatDateForDisplay(dateToDisplay);
    }
    // For forced range mode without selection, show today's date
    return formatDateForDisplay(new Date());
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target as Node)
      ) {
        setIsDatePickerVisible(false);
        setTempRangeStart(null);
      }
    };
    
    // Only add event listener if showButton is true
    if (showButton) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      if (showButton) {
        document.removeEventListener('mousedown', handleClickOutside);
      }
    };
  }, [showButton]);

  const calendarDays = generateCalendarDays(viewedMonth);
  const monthYearDisplay = viewedMonth.toLocaleString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  // Apply background color using classNames if provided
  const calendarButtonClasses = classNames(
    "relative cursor-pointer flex gap-2 items-center justify-center p-2.5 rounded-full mr-3",
    {
      "bg-gray-500/20": !backgroundColor, // Default background
      [`bg-${backgroundColor}`]: backgroundColor && !backgroundColor.startsWith('#'), // For Tailwind classes
    }
  );

  // Apply text color using classNames if provided
  const textClasses = classNames("text-sm cursor-pointer", {
    "text-white": !textColor, // Default text color
    [`text-${textColor}`]: textColor && !textColor.startsWith('#'), // For Tailwind classes
  });

  const iconClasses = classNames("h-5 w-[1.25rem]", {
    "text-white": !textColor, // Default icon color
    [`text-${textColor}`]: textColor && !textColor.startsWith('#'), // For Tailwind classes
  });

  const chevronClasses = classNames("h-4 w-4 ml-1", {
    "text-white": !textColor, // Default chevron color
    [`text-${textColor}`]: textColor && !textColor.startsWith('#'), // For Tailwind classes
  });

  // Prepare inline styles for hex colors
  const inlineStyle: React.CSSProperties = {};
  if (backgroundColor?.startsWith('#')) {
    inlineStyle.backgroundColor = backgroundColor;
  }
  if (textColor?.startsWith('#')) {
    inlineStyle.color = textColor;
  }

  // Calendar picker component
  const calendarPicker = (
    <div
      ref={datePickerRef}
      className="bg-white dark:bg-surfaceColor rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 w-[18rem] py-2"
      style={{ maxHeight: '500px' }}
    >
      {/* Range Mode Toggle Switch - Hide if enableRangeSelection is forced */}
      {!enableRangeSelection && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-200 dark:border-gray-700">
          <span className="text-sm text-gray-700 dark:text-gray-300">
            {isRangeMode ? 'Date Range' : 'Single Date'}
          </span>
          <button
            onClick={handleModeToggle}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
              isRangeMode 
                ? 'bg-blue-600' 
                : 'bg-gray-200 dark:bg-gray-600'
            }`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                isRangeMode ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>
      )}

      {/* Calendar Header */}
      <div className="flex justify-between items-center px-4 py-2 border-b border-gray-200 dark:border-gray-700">
        <button
          onClick={prevMonth}
          className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white focus:outline-none"
        >
          <svg className="h-5 w-[1.25rem]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h2 className="text-sm font-medium text-gray-900 dark:text-white">
          {monthYearDisplay}
        </h2>
        <button
          onClick={nextMonth}
          className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white focus:outline-none"
        >
          <svg className="h-5 w-[1.25rem]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>

      {/* Range Selection Instructions */}
      {isRangeMode && (
        <div className="px-4 py-2 text-xs text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-gray-700">
          {tempRangeStart ? 'Select end date' : 'Select start date'}
        </div>
      )}

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-0 text-center my-1">
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((day) => (
          <div
            key={day}
            className="text-xs font-medium text-gray-500 dark:text-gray-400 py-1"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-0 text-center">
        {calendarDays.map((day: CalendarDay, index: number) => {
          const isHovered = tempRangeStart && day.date > tempRangeStart;
          
          return (
            <div
              key={index}
              onClick={() => handleDateSelect(day.date)}
              className={`
                cursor-pointer text-sm py-2 leading-none
                ${day.isCurrentMonth ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-600'}
                ${day.isSelected || day.isRangeStart || day.isRangeEnd ? 'bg-primary text-white rounded-full' : ''}
                ${day.isInRange && !day.isSelected ? 'bg-primary/20' : ''}
                ${day.isToday && !day.isSelected && !day.isInRange ? 'border border-primary rounded-full' : ''}
                ${isHovered ? 'bg-primary/10' : ''}
                hover:bg-gray-100 dark:hover:bg-gray-800
              `}
              style={{
                width: '32px',
                height: '32px',
                margin: '1px auto',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {day.date.getDate()}
            </div>
          );
        })}
      </div>
    </div>
  );

  // Return the appropriate layout based on showButton
  if (!showButton) {
    // Direct calendar mode - no button wrapper
    return <div className="relative flex items-center">{calendarPicker}</div>;
  }

  // Original button mode with dropdown - now with positioning control
  return (
    <div className="relative flex items-center">
      <button
        className={calendarButtonClasses}
        onClick={handleCalendarClick}
        style={inlineStyle}
      >
        <FiCalendar className={iconClasses} />
        <span className={textClasses}>{getDisplayValue()}</span>
        <FiChevronDown className={chevronClasses} />
      </button>

      {isDatePickerVisible && (
        <div
          className={classNames(
            "absolute top-full mt-2 z-50",
            dropdownPosition === 'right' ? 'right-0' : 'left-0'
          )}
        >
          {calendarPicker}
        </div>
      )}
    </div>
  );
};

export default Calendar;
