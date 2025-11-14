import React, { useState, useEffect } from 'react';
import useOrgTheme from 'hooks/useOrgTheme';
import { useRouter } from 'next/router';
import DashboardHeader from '../../shared/DashboardHeader';
import SystemIntegrationsCard from './SystemIntegrations';
import CameraStatusCard from './CameraStatus';
import ViolationAnalysis from './ViolationAnalysis';
import RealtimeAlertCard from './RealtimeAlertCard';
import ComplianceOverview from '../../shared/ComplianceOverview';
import { useComplianceData } from 'hooks/useComplianceData';
import { DateRange } from 'components/shared/calendar';
import { useAlerts, useResolveAlert } from 'hooks/useAlerts';
import { useTrends } from 'hooks/useTrends';
import { useSystemStatus } from 'hooks/useSystemStatus';

const PPEDashboard: React.FC = () => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const { theme } = useOrgTheme(teamSlug);
  const primaryColor = theme?.primaryColor || '#16355D';

  // Initialize with today's date and single date mode
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [selectedDateRange, setSelectedDateRange] = useState<
    DateRange | undefined
  >();
  const [isRangeMode, setIsRangeMode] = useState<boolean>(false);
  const [trendFilter, setTrendFilter] = useState<string>('All');
  const [showTrendFilter, setShowTrendFilter] = useState<boolean>(false);

  // Fetch compliance data from API with selectedDate or dateRange
  const {
    data: complianceData,
    error: complianceError,
    isLoading: complianceLoading,
  } = useComplianceData(
    teamSlug,
    isRangeMode ? undefined : selectedDate,
    isRangeMode ? selectedDateRange : undefined
  );

  // Get alerts data from the updated API
  const {
    alerts: apiAlerts,
    stats: violationStats,
    error: alertsError,
    isLoading: alertsLoading,
    mutate: reloadAlerts,
  } = useAlerts(teamSlug);

  // Generate a unique numeric ID for each alert
  let numericId = 1;

  // Convert the new API alerts format to the legacy format for UI compatibility
  const alerts = apiAlerts
    ? apiAlerts.map((alert) => ({
        id: numericId++,
        type: `Missing PPE: ${alert.violations.join(', ')}`,
        message: `Worker failed to wear required safety items: ${alert.violations.join(', ')}`,
        location: `${alert.zone}, ${alert.location}`,
        user: alert.workerId,
        time: new Date(alert.timestamp).toLocaleTimeString(),
        severity: getSeverityFromViolations(alert.violations),
        _originalId: alert.id,
      }))
    : [];

  // Create a mapping of numeric IDs to original string IDs
  const idMapping = new Map<number, string>();
  apiAlerts?.forEach((alert, index) => {
    idMapping.set(index + 1, alert.id);
  });

  // Helper function to determine severity based on violation count
  function getSeverityFromViolations(
    violations: string[]
  ): 'low' | 'medium' | 'high' {
    if (violations.length >= 3) return 'high';
    if (violations.length === 2) return 'medium';
    return 'low';
  }

  const resolveAlertFromAPI = useResolveAlert(teamSlug);
  // Pass the trend filter to useTrends and ViolationAnalysis
  useTrends(
    teamSlug,
    'week',
    isRangeMode ? undefined : selectedDate,
    isRangeMode ? selectedDateRange : undefined
  );
  useSystemStatus(teamSlug);

  const formatDateForDisplay = (date: Date | DateRange) => {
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

    return (date as Date).toLocaleDateString('en-US', {
      weekday: 'short',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    setIsRangeMode(false);
    setSelectedDateRange(undefined); // Clear range when switching to single date
  };

  const handleDateRangeChange = (dateRange: DateRange) => {
    setSelectedDateRange(dateRange);
    setIsRangeMode(true);
  };

  const [currentTime, setCurrentTime] = useState<string>(
    new Date().toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    })
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        })
      );
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleResolveAlert = (id: number) => {
    // Find the original string ID from our mapping
    const originalId = idMapping.get(id);

    if (!originalId) {
      return;
    }

    // Update local state to remove the resolved alert
    if (alerts) {
      const updatedAlerts = alerts.filter((alert) => alert.id !== id);

      // Find the API alert with this original ID
      const apiUpdatedAlerts = apiAlerts.filter(
        (alert) => alert.id !== originalId
      );

      // Optimistically update the UI with correct type including stats
      reloadAlerts(
        {
          alerts: apiUpdatedAlerts,
          total: apiUpdatedAlerts.length,
          limit: 10,
          offset: 0,
          stats: violationStats, // Include stats property to match AlertsResponse type
        },
        false
      );

      // Call the legacy API handler
      fetch(`/api/alerts/${id}/resolve`, {
        method: 'POST',
      }).catch(() => {
        // On error, revert the optimistic update
        reloadAlerts();
      });

      // Call the new API handler with the original string ID
      resolveAlertFromAPI(originalId);
    }
  };

  const handleTrendFilterSelect = (filter: string) => {
    setTrendFilter(filter);
    setShowTrendFilter(false);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        !event.target ||
        !(event.target as Element).closest('.trend-filter-container')
      ) {
        setShowTrendFilter(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Update loading state
  const isLoading = complianceLoading || alertsLoading;

  return (
    <div className="bg-gray-100 dark:bg-backgroundColor min-h-screen relative">
      <DashboardHeader
        title="PPE Compliance Dashboard"
        primaryColor={primaryColor}
        showDatePicker={true}
        selectedDate={selectedDate}
        selectedDateRange={selectedDateRange}
        onDateChange={handleDateChange}
        onDateRangeChange={handleDateRangeChange}
        formattedDate={
          isRangeMode && selectedDateRange
            ? formatDateForDisplay(selectedDateRange)
            : formatDateForDisplay(selectedDate)
        }
        currentTime={currentTime}
        enableRangeSelection={false}
      />

      <div
        className="px-2 sm:px-3 lg:px-4 relative"
        style={{ marginTop: '-100px' }}
      >
        <ComplianceOverview
          complianceData={complianceData}
          isLoading={isLoading}
          primaryColor={primaryColor}
          teamSlug={teamSlug}
          selectedDate={isRangeMode ? undefined : selectedDate}
          selectedDateRange={isRangeMode ? selectedDateRange : undefined}
        />

        <div className="mb-4">
          <div className="px-4 py-2 sm:px-1 border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center">
              <h3 className="text-2xl leading-6 font-semibold text-headerColor">
                Trends
              </h3>

              <div className="relative trend-filter-container">
                <button
                  className="flex items-center justify-between text-sm text-textColor border border-borderColor rounded-xl px-4 py-1.5 bg-surfaceColor hover:bg-hoverColor"
                  onClick={() => setShowTrendFilter(!showTrendFilter)}
                >
                  {trendFilter}
                  <svg
                    className="ml-1 h-5 w-5 flex-shrink-0 -mt-1"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {showTrendFilter && (
                  <div className="absolute right-0 mt-2 w-[10rem] rounded-md shadow-lg py-1 bg-surfaceColor ring-1 ring-black ring-opacity-5 z-10">
                    <button
                      onClick={() => handleTrendFilterSelect('All')}
                      className="block w-full text-left px-4 py-2 text-sm text-textColor hover:bg-hoverColor"
                    >
                      All
                    </button>
                    <button
                      onClick={() => handleTrendFilterSelect('Weekly')}
                      className="block w-full text-left px-4 py-2 text-sm text-textColor hover:bg-hoverColor"
                    >
                      Weekly
                    </button>
                    <button
                      onClick={() => handleTrendFilterSelect('Monthly')}
                      className="block w-full text-left px-4 py-2 text-sm text-textColor hover:bg-hoverColor"
                    >
                      Monthly
                    </button>
                    <button
                      onClick={() => handleTrendFilterSelect('Quarterly')}
                      className="block w-full text-left px-4 py-2 text-sm text-textColor hover:bg-hoverColor"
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
              <ViolationAnalysis
                teamSlug={teamSlug}
                selectedDate={isRangeMode ? undefined : selectedDate}
                selectedDateRange={isRangeMode ? selectedDateRange : undefined}
                trendFilter={trendFilter}
              />
            </div>

            <div className="mb-3">
              <CameraStatusCard teamSlug={teamSlug} />
            </div>

            <div className="mb-3">
              <SystemIntegrationsCard teamSlug={teamSlug} />
            </div>
          </div>

          <div className="lg:col-span-2 xl:col-span-2 2xl:col-span-2 mb-3">
            <RealtimeAlertCard
              alerts={alerts || []}
              onResolve={handleResolveAlert}
              violationStats={violationStats}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PPEDashboard;
