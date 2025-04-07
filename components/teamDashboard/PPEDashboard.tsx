import React, { useState, useEffect, useRef } from 'react';
import useOrgTheme from 'hooks/useOrgTheme';
import { useRouter } from 'next/router';
import DashboardHeader from '../common/DashboardHeader';
import SystemIntegrationsCard from './SystemIntegrations';
import CameraStatusCard from './CameraStatus';
import ViolationAnalysis from './ViolationAnalysis';
import RealtimeAlertCard from './RealtimeAlertCard';
import { FiShield } from 'react-icons/fi';
import useSWR from 'swr';
import fetcher from '@/lib/fetcher';
import { FaHand, FaHelmetSafety, FaShirt } from 'react-icons/fa6';

// Define compliance data interface
interface ComplianceData {
  overall: number;
  hardHat: number;
  vest: number;
  safetyGlasses: number;
}

// Define Alert interface
interface Alert {
  id: number;
  type: string;
  message?: string;
  location: string;
  user: string;
  time: string;
  severity: 'low' | 'medium' | 'high';
}

// Define calendar day interface
interface CalendarDay {
  date: Date;
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
}

const PPEDashboard: React.FC = () => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const { theme } = useOrgTheme(teamSlug);
  const primaryColor = theme?.primaryColor || '#16355D';
  
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [trendFilter, setTrendFilter] = useState<string>("All");
  const [showTrendFilter, setShowTrendFilter] = useState<boolean>(false);

  // Fetch compliance data from API
  const { data: complianceData, error: complianceError, isLoading: complianceLoading } = 
    useSWR('/api/compliance-data', fetcher, {
      fallbackData: {
        overall: 87.5,
        hardHat: 92.3,
        vest: 85.7,
        safetyGlasses: 78.4
      }
    });

  // Fetch alerts data from API
  const { data: alerts, error: alertsError, isLoading: alertsLoading, mutate: reloadAlerts } = 
    useSWR('/api/alerts', fetcher, {
      fallbackData: [] // Empty array as fallback
    });

  const formatDateForDisplay = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
  };

  const [currentTime, setCurrentTime] = useState<string>(
    new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }));
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleResolveAlert = (id: number) => {
    // Update local state to remove the resolved alert
    if (alerts) {
      const updatedAlerts = alerts.filter((alert) => alert.id !== id);
      
      // Optimistically update the UI
      reloadAlerts(updatedAlerts, false);
      
      // Update the backend through API
      fetch(`/api/alerts/${id}/resolve`, {
        method: 'POST',
      }).catch(error => {
        console.error('Error resolving alert:', error);
        // On error, revert the optimistic update
        reloadAlerts();
      });
    }
  };

  const handleTrendFilterSelect = (filter: string) => {
    setTrendFilter(filter);
    setShowTrendFilter(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!event.target || !(event.target as Element).closest('.trend-filter-container')) {
        setShowTrendFilter(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Loading state
  const isLoading = complianceLoading || alertsLoading;

  const ComplianceCard = ({ title, percentage, trend }: { title: string; percentage: number; trend?: string }) => {
    const getIcon = () => {
      switch (title) {
        case 'Overall Compliance':
          return <FiShield className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
        case 'Hard Hat Compliance':
          return <FaHelmetSafety className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
        case 'Vest Compliance':
          return <FaShirt className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
        case 'Safety Gloves Compliance':
          return <FaHand className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
        default:
          return <FiShield className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
      }
    };

    const totalAttendance = 250;
    const compliantCount = Math.round((percentage / 100) * totalAttendance);

    return (
      <div className="relative bg-white dark:bg-surfaceColor rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 w-full flex flex-col">
        <div className="p-3">
          <div className="flex">
            <div className="flex-shrink-0 mr-3">
              <div
                className="rounded-full flex items-center justify-center h-12 w-12 bg-[#EAEAEA] dark:bg-gray-600"
              >
                {getIcon()}
              </div>
            </div>

            <div className="flex-1">
              <h3 className="text-xs font-medium dark:text-textColor">{title}</h3>

              <p className="text-xs dark:text-gray-400">
                <span className="text-2xl font-medium">{compliantCount}</span>

                {title === 'Overall Compliance' && (
                  <span className="text-xs text-gray-500 font-medium">/ {totalAttendance}  Total Attendance</span>
                )}
              </p>
            </div>
          </div>

          <div className="w-full">
            <div className="flex justify-end mb-0.5">
              <span className="text-sm font-thin text-gray-900 dark:text-textColor">{Math.round(percentage)}%</span>
            </div>

            <div className="bg-gray-200 dark:bg-gray-700 h-1.5 w-full overflow-hidden rounded-full">
              <div
                className="h-1.5 transition-all duration-500 ease-in-out"
                style={{ 
                  width: `${percentage}%`,
                  backgroundColor: primaryColor 
                }}
              ></div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const [showDatePicker, setShowDatePicker] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  const generateCalendarDays = (date: Date): CalendarDay[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days: CalendarDay[] = [];

    const firstDayOfWeek = firstDay.getDay();
    for (let i = firstDayOfWeek; i > 0; i--) {
      const prevMonthDay = new Date(year, month, 1 - i);
      days.push({
        date: prevMonthDay,
        isCurrentMonth: false,
        isToday: isSameDay(prevMonthDay, new Date()),
        isSelected: isSameDay(prevMonthDay, selectedDate)
      });
    }
    for (let i = 1; i <= lastDay.getDate(); i++) {
      const currentDate = new Date(year, month, i);
      days.push({
        date: currentDate,
        isCurrentMonth: true,
        isToday: isSameDay(currentDate, new Date()),
        isSelected: isSameDay(currentDate, selectedDate)
      });
    }
    const lastDayOfWeek = lastDay.getDay();
    for (let i = 1; i < 7 - lastDayOfWeek; i++) {
      const nextMonthDay = new Date(year, month + 1, i);
      days.push({
        date: nextMonthDay,
        isCurrentMonth: false,
        isToday: isSameDay(nextMonthDay, new Date()),
        isSelected: isSameDay(nextMonthDay, selectedDate)
      });
    }
    return days;
  };

  const isSameDay = (date1: Date, date2: Date) => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const [viewedMonth, setViewedMonth] = useState(new Date());
  const calendarDays: CalendarDay[] = generateCalendarDays(viewedMonth);

  const prevMonth = () => {
    setViewedMonth(new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setViewedMonth(new Date(viewedMonth.getFullYear(), viewedMonth.getMonth() + 1, 1));
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setShowDatePicker(false);
  };

  const monthYearDisplay = viewedMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setShowDatePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCalendarClick = () => {
    setViewedMonth(new Date(selectedDate));
    setShowDatePicker(!showDatePicker);
  };

  return (
    <div className="bg-gray-100 dark:bg-backgroundColor min-h-screen relative">
      <DashboardHeader 
        title="PPE Compliance Dashboard"
        primaryColor={primaryColor}
        showDatePicker={true}
        selectedDate={selectedDate}
        onDateChange={handleDateChange}
        formattedDate={formatDateForDisplay(selectedDate)}
        currentTime={currentTime}
      />

      <div className="px-2 sm:px-3 lg:px-4 relative" style={{ marginTop: '-100px' }}>
        <div className="mb-3">
          <h2 className="text-xl font-thin text-white mb-1 ml-1">Overview</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 mb-3 relative z-10">
          {isLoading ? (
            // Skeleton loading state for cards
            Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="bg-white dark:bg-surfaceColor rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 w-full h-28 animate-pulse">
                <div className="flex p-4">
                  <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  <div className="ml-4 space-y-2 w-full">
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))
          ) : complianceData && (
            <>
              <ComplianceCard 
                title="Overall Compliance" 
                percentage={Number(complianceData.overall.toFixed(1))} 
                trend="up" 
              />
              <ComplianceCard 
                title="Hard Hat Compliance" 
                percentage={Number(complianceData.hardHat.toFixed(1))} 
                trend="up" 
              />
              <ComplianceCard 
                title="Vest Compliance" 
                percentage={Number(complianceData.vest.toFixed(1))} 
                trend="down" 
              />
              <ComplianceCard 
                title="Safety Gloves Compliance" 
                percentage={Number(complianceData.safetyGlasses.toFixed(1))} 
                trend="stable" 
              />
            </>
          )}
        </div>
        
        <div className='mb-4'>
          <div className="px-4 py-2 sm:px-1 border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl leading-6 font-semibold text-black dark:text-textColor">
                Trends
              </h3>
              
              {/* Add dropdown similar to RealtimeAlert */}
              <div className="relative trend-filter-container">
                <button
                  className="flex items-center justify-between text-sm text-gray-600 dark:text-textColor border border-gray-200 dark:border-borderColor rounded-xl px-3 py-1.5 bg-[#F9F9F9] dark:bg-surfaceColor hover:bg-gray-50 dark:hover:bg-gray-800"
                  onClick={() => setShowTrendFilter(!showTrendFilter)}
                >
                  {trendFilter}
                  <svg className="ml-2 h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {showTrendFilter && (
                  <div className="absolute right-0 mt-2 w-40 rounded-md shadow-lg py-1 bg-white dark:bg-gray-800 ring-1 ring-black ring-opacity-5 z-10">
                    <button
                      onClick={() => handleTrendFilterSelect("All")}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      All
                    </button>
                    <button
                      onClick={() => handleTrendFilterSelect("Weekly")}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Weekly
                    </button>
                    <button
                      onClick={() => handleTrendFilterSelect("Monthly")}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Monthly
                    </button>
                    <button
                      onClick={() => handleTrendFilterSelect("Quarterly")}
                      className="block w-full text-left px-4 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      Quarterly
                    </button>
                  </div>
                )}
              </div>
            </div>
            <p className="mt-1 text-sm text-gray-500 dark:text-textColor">
              Smart insight of current performance of your work
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-6 xl:grid-cols-6 2xl:grid-cols-6 gap-3">
          <div className="lg:col-span-4 xl:col-span-4 2xl:col-span-4">
            <div className="mb-3">
              <ViolationAnalysis />
            </div>
            
            <div className="mb-3">
              <CameraStatusCard />
            </div>
            
            <div className="mb-3">
              <SystemIntegrationsCard />
            </div>
          </div>
          
          <div className="lg:col-span-2 xl:col-span-2 2xl:col-span-2 mb-3">
            <RealtimeAlertCard 
              alerts={alerts || []}
              onResolve={handleResolveAlert}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PPEDashboard;