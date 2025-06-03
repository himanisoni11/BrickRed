import React, { useState, useEffect, useRef } from 'react';
import {
  FiDownload,
  FiCalendar,
  FiFileText,
  FiGrid,
  FiDatabase,
  FiX,
  FiChevronDown,
  FiLoader,
} from 'react-icons/fi';
import { useReports } from '../../../../hooks/useReportHooks';
import { useRouter } from 'next/router';
import useOrgTheme from '../../../../hooks/useOrgTheme';
import { ReportFormat, ReportType } from '@prisma/client';
import { Table } from '../../../shared/table/Table';
import { TableBodyType } from '../../../shared/table/TableBody';
import ButtonFromTheme from '../../../shared/ButtonFromTheme';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { getReportData, Report as SampleReport } from './reportsData';
import { col } from 'sequelize';

interface ComplianceReportsProps {
  // You can add props here as needed
}

// Default report templates for the UI
const DEFAULT_REPORT_TEMPLATES = [
  {
    id: 'template-COMPLIANCE_SUMMARY',
    type: 'COMPLIANCE_SUMMARY' as ReportType,
    title: 'Compliance Summary Report',
    description: 'Overview of compliance metrics across all areas',
    pages: 5,
  },
  {
    id: 'template-VIOLATION_TREND',
    type: 'VIOLATION_TREND' as ReportType,
    title: 'Violation Trends Report',
    description: 'Analysis of violation patterns over time',
    pages: 8,
  },
  {
    id: 'template-REPEAT_OFFENDERS_ANALYSIS',
    type: 'REPEAT_OFFENDERS_ANALYSIS' as ReportType,
    title: 'Repeat Offenders Analysis',
    description: 'Detailed analysis of repeat offenders',
    pages: 10,
  },
  {
    id: 'template-ZONE_LOCATION_ANALYSIS',
    type: 'ZONE_LOCATION_ANALYSIS' as ReportType,
    title: 'Zone Location Analysis',
    description: 'Compliance analysis by zone and location',
    pages: 12,
  },
];

const ComplianceReports: React.FC<ComplianceReportsProps> = () => {
  // Keep the original samples from reportsData.ts for UI consistency
  const [samples] = useState<SampleReport[]>(getReportData());

  // Manage date ranges for each report template
  const [dateRanges, setDateRanges] = useState<
    Record<string, { start?: Date; end?: Date }>
  >({});
  const [activeReport, setActiveReport] = useState<string | null>(null);
  const [formats, setFormats] = useState<Record<string, ReportFormat[]>>({});

  // Track which dropdown is currently open (only one can be open at a time)
  const [openDropdown, setOpenDropdown] = useState<{
    type: 'date' | 'format';
    id: string;
  } | null>(null);

  const router = useRouter();
  const { slug } = router.query;
  const teamSlug = Array.isArray(slug) ? slug[0] : slug || '';

  const { theme } = useOrgTheme(teamSlug);
  const {
    reports,
    isLoading,
    error,
    fetchReports,
    downloadReport,
    generateReport,
  } = useReports(teamSlug);

  // Create refs for the containers
  const dropdownContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (teamSlug) {
      fetchReports();
    }
  }, [teamSlug, fetchReports]);

  // Initialize formats for report templates
  useEffect(() => {
    // Set default formats for all templates
    const defaultFormats: Record<string, ReportFormat[]> = {};
    DEFAULT_REPORT_TEMPLATES.forEach((template) => {
      defaultFormats[template.id] = ['PDF'];
    });
    setFormats(defaultFormats);
  }, []);

  // Add global click listener to close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        openDropdown &&
        dropdownContainerRef.current &&
        !dropdownContainerRef.current.contains(event.target as Node)
      ) {
        setOpenDropdown(null);
      }
    }

    // Add event listener only when a dropdown is open
    if (openDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openDropdown]);

  // Format handlers
  const formatIcons = {
    PDF: <FiFileText className="h-4 w-4 mr-1" />,
    EXCEL: <FiGrid className="h-4 w-4 mr-1" />,
    CSV: <FiDatabase className="h-4 w-4 mr-1" />,
  };

  const toggleDatePicker = (reportId: string) => {
    if (
      openDropdown &&
      openDropdown.type === 'date' &&
      openDropdown.id === reportId
    ) {
      // Close the dropdown if it's already open
      setOpenDropdown(null);
    } else {
      // Open this dropdown and close any others
      setOpenDropdown({ type: 'date', id: reportId });
    }
  };

  const toggleFormatDropdown = (reportId: string) => {
    if (
      openDropdown &&
      openDropdown.type === 'format' &&
      openDropdown.id === reportId
    ) {
      // Close the dropdown if it's already open
      setOpenDropdown(null);
    } else {
      // Open this dropdown and close any others
      setOpenDropdown({ type: 'format', id: reportId });
    }
  };

  const handleDateChange = (
    reportId: string,
    dates: [Date | null, Date | null]
  ) => {
    const [start, end] = dates;

    // Update the date range state
    setDateRanges((prev) => ({
      ...prev,
      [reportId]: {
        start: start || undefined,
        end: end || undefined,
      },
    }));

    // Only close the calendar if both dates are selected
    // This ensures the calendar stays open during range selection
    if (start && end) {
      // Add a short delay to allow the user to see their selection before closing
      setTimeout(() => setOpenDropdown(null), 300);
    }
  };

  const toggleFormat = (reportId: string, format: ReportFormat) => {
    setFormats((prev) => {
      const currentFormats = [...(prev[reportId] || [])];
      if (currentFormats.includes(format)) {
        // Allow removing the last format (can be empty)
        return {
          ...prev,
          [reportId]: currentFormats.filter((f) => f !== format),
        };
      } else {
        return {
          ...prev,
          [reportId]: [...currentFormats, format],
        };
      }
    });
  };

  const handleGenerateReport = async (
    reportId: string,
    title: string,
    type: ReportType
  ) => {
    const dateRange = dateRanges[reportId];
    if (!dateRange?.start || !dateRange?.end) {
      return;
    }

    const reportFormats = formats[reportId];
    if (!reportFormats || reportFormats.length === 0) {
      return;
    }

    setActiveReport(reportId);

    try {
      const reportData = {
        title,
        description: `Generated ${formatReportType(type)} report`,
        type,
        formats: reportFormats,
        startDate: dateRange.start.toISOString(),
        endDate: dateRange.end.toISOString(),
      };

      // Generate the report
      const generatedReport = await generateReport(reportData);
      await fetchReports();

      // If report was generated successfully, trigger download for each format
      if (generatedReport) {
        // Download each format, but wait briefly between downloads
        for (let i = 0; i < reportFormats.length; i++) {
          // Small delay between downloads to prevent browser issues
          if (i > 0) await new Promise((r) => setTimeout(r, 500));

          await downloadReport(generatedReport.id, reportFormats[i]);
        }
      }

      // Clear the date range after successful generation
      setDateRanges((prev) => ({
        ...prev,
        [reportId]: { start: undefined, end: undefined },
      }));
    } catch (err) {
      console.error('Failed to generate report:', err);
    } finally {
      setActiveReport(null);
    }
  };

  const handleDownload = async (reportId: string, format: ReportFormat) => {
    await downloadReport(reportId, format);
  };

  // Format date ranges for display
  const formatDateRange = (reportId: string) => {
    const range = dateRanges[reportId] || {};
    if (!range.start) return 'Select date range';

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    };

    if (range.start && range.end) {
      return `${formatDate(range.start)} - ${formatDate(range.end)}`;
    }

    return formatDate(range.start);
  };

  console.log('theme value:', theme);  // For the date picker dropdown
  const datePickerStyles = {
    position: 'absolute' as const,
    zIndex: 100,
    right: 0,
    top: '100%',
    minWidth: '300px',
    backgroundColor: 'var(--surface-color)', // switched to surfaceColor
    borderRadius: '0.5rem',
    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
    padding: '0.5rem',
    border: 'none', // remove border
  };

  // Add a separate click handler for the dropdown container to stop propagation
  const handleDropdownContentClick = (e: React.MouseEvent) => {
    // Prevent clicks inside the dropdown from closing it
    e.stopPropagation();
  };

  // Prepare table data for displaying generated reports
  const tableColumns = ['Title', 'Type', 'Generated', 'Formats', 'Actions'];
  const tableData: TableBodyType[] = reports.map((report) => ({
    id: report.id,
    cells: [
      { text: report.title },
      { text: formatReportType(report.type) },
      { text: formatDate(new Date(report.generatedOn)) },
      {
        element: (
          <div className="flex space-x-2">
            {report.formats.map((format) => (
              <span
                key={format}
                className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-xs flex items-center"
              >
                {formatIcons[format as keyof typeof formatIcons]} {format}
              </span>
            ))}
          </div>
        ),
      },
      {
        actions: [
          {
            text: 'Download',
            icon: <FiDownload className="h-5 w-5" />,
            onClick: () => handleDownload(report.id, report.formats[0]),
            destructive: false,
          },
        ],
      },
    ],
  }));
  
  return (
    <>
    <style>
      {`
        .react-datepicker__day,
        .react-datepicker__day-name {
          color: ${'var(--text-color)'} !important;
        }
        .react-datepicker__header {
          background-color: var(--background-color, #fff) !important;
          color: ${'var(--text-color)'} !important;
          border: none !important;
          border-radius: 0.5rem 0.5rem 0 0 !important;
          border-bottom: 1px solid var(--border-color, #e5e7eb) !important;
        }
        .react-datepicker__current-month,
        .react-datepicker__day-name {
          color: ${'var(--text-color)'} !important;
        }
        .react-datepicker__day--selected,
          .react-datepicker__day--in-range,
          .react-datepicker__day--in-selecting-range {
          color: #fff !important;
        }
        .dark .react-datepicker__day:hover {
          background-color: #374151 !important;
          color: #e5e7eb !important;
        }
        .react-datepicker,
        .react-datepicker__month-container {
          background-color: var(--surface-color) !important;
          border: none !important;
          border-radius: 0.5rem !important;
        }
      `}
    </style>
    <div>
      {/* Sample report tiles - using the same UI as the original */}
      <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {samples.map((report, index) => {
          // Match each sample with a report template type (using index for simplicity)
          const reportTemplate =
            DEFAULT_REPORT_TEMPLATES[index % DEFAULT_REPORT_TEMPLATES.length];
          const reportId = reportTemplate.id;

          // Create a unique ID for this report card (for dropdown identification)
          const uniqueReportId = `${reportId}-${index}`;

          return (
            <div
              key={report.id}
              className="bg-surfaceColor dark:bg-surfaceColor rounded-md shadow-sm border border-borderColor dark:border-borderColor relative"
            >
              <div className="p-4 border-b border-borderColor dark:border-borderColor">
                <h4 className="text-sm font-semibold text-gray-900 dark:text-textColor">
                  {report.title}
                </h4>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  {report.frequency}
                </p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Generated on {report.generatedOn}
                </p>
              </div>

              <div className="p-4">
                {/* Format multioption icons as clickable buttons with icon + text */}
                <div className="flex items-center gap-2 mb-3">
                  {(['PDF', 'EXCEL', 'CSV'] as ReportFormat[]).map((format) => {
                    const isSelected = formats[uniqueReportId]?.includes(format);
                    return (
                      <button
                        key={format}
                        type="button"
                        onClick={() => toggleFormat(uniqueReportId, format)}
                        className={`flex items-center gap-1 px-3 py-1 rounded-full border border-borderColor text-xs font-medium transition-colors
                          ${isSelected
                            ? 'bg-backgroundColor text-primary-700 border-primary-600'
                            : 'bg-surfaceColor text-textColor hover:bg-hoverColor'}
                        `}
                        aria-label={`Toggle ${format}`}
                      >
                        {formatIcons[format as keyof typeof formatIcons]}
                        {format}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center space-x-1"> {/* Add 4px space between buttons */}
                  <div className="relative flex-[5_5_0%] w-6/10 mr-2"> {/* Date picker now first and 5/9 width */}
                    <button
                      className={`
                        flex items-center gap-2 px-4 py-2 w-full
                        rounded-md
                        bg-surfaceColor text-textColor
                        hover:bg-hoverColor
                        font-medium transition shadow-sm
                        border border-borderColor
                      `}
                      onClick={() => toggleDatePicker(uniqueReportId)}
                      aria-label="Select date range"
                    >
                      <FiCalendar className="h-5 w-5" />
                      <span className="text-xs">
                        {formatDateRange(uniqueReportId)}
                      </span>
                      <svg
                        className="ml-2 h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth={2}
                        viewBox="0 0 24 24"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>

                    {openDropdown &&
                      openDropdown.type === 'date' &&
                      openDropdown.id === uniqueReportId && (
                        <div
                          ref={dropdownContainerRef}
                          style={{
                            ...datePickerStyles,
                            left: 0, // Align with left edge of button
                            right: 'auto',
                            top: 'calc(100% + 4px)', // 4px gap below the button
                            backgroundColor: 'var(--surface-color)', // Use surfaceColor for dropdown
                          }}
                          className="bg-surfaceColor dark:bg-surfaceColor dark:border-borderColor"
                          onClick={handleDropdownContentClick}
                        >
                          {/* Remove the dropdown title, only show the close button and range */}
                          <div className="mb-2 flex justify-between items-center">
                            <span className="text-sm font-medium text-textColor pl-2">Select a date range</span>
                            <button
                              onClick={() => setOpenDropdown(null)}
                              className="text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                            >
                              <FiX className="h-4 w-4" />
                            </button>
                          </div>
                          <DatePicker
                            selected={dateRanges[uniqueReportId]?.start}
                            onChange={(dates) =>
                              handleDateChange(
                                uniqueReportId,
                                dates as [Date | null, Date | null]
                              )
                            }
                            startDate={dateRanges[uniqueReportId]?.start}
                            endDate={dateRanges[uniqueReportId]?.end}
                            selectsRange
                            inline
                            calendarClassName={`!bg-surfaceColor dark:!bg-surfaceColor rounded-lg shadow-lg border border-borderColor p-2`}
                            dayClassName={date => {
                              const isToday = (() => {
                                const now = new Date();
                                return (
                                  date.getDate() === now.getDate() &&
                                  date.getMonth() === now.getMonth() &&
                                  date.getFullYear() === now.getFullYear()
                                );
                              })();
                              let base = "rounded-full hover:bg-gray-100 dark:hover:bg-gray-800";
                              if (isToday && !dateRanges[uniqueReportId]?.start && !dateRanges[uniqueReportId]?.end) {
                                base += " bg-hoverColor";
                              }
                              return base;
                            }}
                            shouldCloseOnSelect={false}
                            renderCustomHeader={({
                              date,
                              decreaseMonth,
                              increaseMonth,
                              prevMonthButtonDisabled,
                              nextMonthButtonDisabled,
                            }) => (
                              <div className="flex items-center justify-between p-2 bg-backgroundColor text-textColor rounded-t-lg border-b border-borderColor">
                                <button onClick={decreaseMonth} disabled={prevMonthButtonDisabled}>{'<'}</button>
                                <span>
                                  {date.toLocaleString('default', { month: 'long' })} {date.getFullYear()}
                                </span>
                                <button onClick={increaseMonth} disabled={nextMonthButtonDisabled}>{'>'}</button>
                              </div>
                            )}
                          />
                        </div>
                      )}
                  </div>
                  <div className="flex-[4_4_0%] w-4/10">
                    <ButtonFromTheme
                      className={`inline-flex items-center px-3 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900 w-full
                        ${
                          formats[uniqueReportId]?.length > 0 && dateRanges[uniqueReportId]?.start && dateRanges[uniqueReportId]?.end
                            ? 'bg-primary-600 text-textColor hover:bg-primary-700 border-primary-600 cursor-pointer'
                            : 'bg-surfaceColor text-textColor border border-borderColor opacity-60 cursor-not-allowed pointer-events-none'
                        }
                      `}
                      outline={false}
                      icon={
                        activeReport === uniqueReportId ? (
                          <FiLoader className="h-4 w-4 mr-2 animate-spin" />
                        ) : (
                          <FiDownload className="h-4 w-4 mr-2" />
                        )
                      }
                      iconClassName=""
                      onClick={() =>
                        formats[uniqueReportId]?.length > 0 && dateRanges[uniqueReportId]?.start && dateRanges[uniqueReportId]?.end
                          ? handleGenerateReport(
                              uniqueReportId,
                              report.title,
                              reportTemplate.type
                            )
                          : undefined
                      }
                      disabled={
                        activeReport === uniqueReportId ||
                        !(formats[uniqueReportId]?.length > 0 && dateRanges[uniqueReportId]?.start && dateRanges[uniqueReportId]?.end)
                      }
                    >
                      {activeReport === uniqueReportId
                        ? 'Generating...'
                        : 'Generate'}
                    </ButtonFromTheme>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Display generated reports in a table below */}
      <div className="mt-8">
        <Table
          heading="Generated Reports"
          cols={tableColumns}
          body={tableData}
          showDropdown={false}
        />

        {isLoading && (
          <div className="flex justify-center items-center p-8">
            <FiLoader className="h-8 w-8 animate-spin text-primary-500" />
          </div>
        )}

        {!isLoading && reports.length === 0 && (
          <div className="text-center p-8 text-gray-500 dark:text-gray-400">
            No reports have been generated yet. Use the tiles above to generate
            reports.
          </div>
        )}

        {error && (
          <div className="text-center p-4 text-red-500">
            Error: {error.message}
          </div>
        )}
      </div>
    </div>
    </>
  );
};

// Helper functions for formatting
function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

function formatReportType(type: string): string {
  return type
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function formatReportFormat(format: string): string {
  const formatNames: Record<string, string> = {
    pdf: 'PDF',
    excel: 'Excel',
    csv: 'CSV',
  };
  return formatNames[format.toLowerCase()] || format;
}

export default ComplianceReports;
