import React, { useState } from 'react';
import { 
  FiDownload, 
  FiMail, 
  FiCalendar, 
  FiFileText, 
  FiGrid, 
  FiBarChart2,
  FiX
} from 'react-icons/fi';
import { getReportData, Report } from './reportsData';
import ButtonFromTheme from '../../shared/ButtonFromTheme';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface ComplianceReportsProps {
  // You can add props here as needed
}

const ComplianceReports: React.FC<ComplianceReportsProps> = () => {
  const [reports, setReports] = useState<Report[]>(getReportData());
  const [startDate, setStartDate] = useState<Date | undefined>(undefined);
  const [endDate, setEndDate] = useState<Date | undefined>(undefined);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Format handlers
  const formatIcons = {
    pdf: <FiFileText className="h-4 w-4 mr-1" />,
    excel: <FiGrid className="h-4 w-4 mr-1" />,
    dashboard: <FiBarChart2 className="h-4 w-4 mr-1" />
  };

  const getFormatName = (format: string) => {
    const formatNames = {
      pdf: 'PDF',
      excel: 'Excel',
      dashboard: 'Dashboard'
    };
    return formatNames[format as keyof typeof formatNames] || format;
  };

  const handleDateChange = (dates: [Date | null, Date | null]) => {
    const [start, end] = dates;
    setStartDate(start || undefined);
    setEndDate(end || undefined);
    
    if (start && end) {
      // Both dates are selected, close the picker
      setShowDatePicker(false);
    }
  };

  const clearDateRange = () => {
    setStartDate(undefined);
    setEndDate(undefined);
  };

  const formatDateRange = () => {
    if (!startDate) return 'Select Date Range';
    
    const formatDate = (date: Date) => {
      return new Intl.DateTimeFormat('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
      }).format(date);
    };
    
    if (startDate && endDate) {
      return `${formatDate(startDate)} - ${formatDate(endDate)}`;
    }
    
    return formatDate(startDate);
  };

  return (
    <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md">
      <div className="px-4 py-3 sm:px-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-textColor">
          Compliance Reports
        </h3>
        <ButtonFromTheme 
          className="font-semibold py-2 px-4 rounded focus:outline-none focus:shadow-outline text-sm"
        >
          Generate New Report
        </ButtonFromTheme>
      </div>
      
      <div className="px-4 py-3 sm:px-6 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-4">
        <div className="relative">
          <div 
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 w-full sm:text-sm border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 rounded-md px-3 py-2 cursor-pointer flex items-center justify-between"
            onClick={() => setShowDatePicker(!showDatePicker)}
          >
            <span>{formatDateRange()}</span>
            <div className="flex items-center">
              {(startDate || endDate) && (
                <button 
                  onClick={(e) => {
                    e.stopPropagation();
                    clearDateRange();
                  }}
                  className="mr-1 text-gray-400 hover:text-gray-500 dark:hover:text-gray-300"
                >
                  <FiX className="h-4 w-4" />
                </button>
              )}
              <FiCalendar className="h-4 w-4 ml-1 text-gray-400" />
            </div>
          </div>
          
          {showDatePicker && (
            <div className="absolute z-10 mt-1 bg-white dark:bg-gray-800 rounded-md shadow-lg p-2 border border-gray-300 dark:border-gray-700">
              <DatePicker
                selected={startDate}
                onChange={handleDateChange}
                startDate={startDate}
                endDate={endDate}
                selectsRange
                inline
                calendarClassName="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200"
                dayClassName={(date) => {
                  const isToday = 
                    date.getDate() === new Date().getDate() && 
                    date.getMonth() === new Date().getMonth() && 
                    date.getFullYear() === new Date().getFullYear();
                  
                  return isToday ? "bg-indigo-100 dark:bg-indigo-900" : "";
                }}
              />
            </div>
          )}
        </div>
      </div>
      
      <div className="p-4 sm:p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {reports.map((report) => (
          <div key={report.id} className="bg-white dark:bg-gray-800 rounded-md shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h4 className="text-sm font-semibold text-gray-900 dark:text-textColor">{report.title}</h4>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">{report.frequency}</p>
              <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Generated on {report.generatedOn}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">Author: {report.author}</p>
            </div>
            
            <div className="p-4 flex items-center space-x-4 text-gray-600 dark:text-gray-400 text-xs">
              {report.formats.map(format => (
                <div key={format} className="flex items-center">
                  {formatIcons[format as keyof typeof formatIcons]} {getFormatName(format)}
                </div>
              ))}
            </div>
            
            <div className="p-4 flex justify-between items-center">
              <ButtonFromTheme 
                className="inline-flex items-center px-3 py-2 text-sm font-medium rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900"
                outline
                icon={<FiDownload />}
                iconClassName="mr-2"
              >
                Download
              </ButtonFromTheme>
              <div className="space-x-2">
                <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                  <FiMail className="h-5 w-5" />
                </button>
                <button className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300">
                  <FiCalendar className="h-5 w-5" />
                </button>
              </div>
            </div>
            
            <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900 text-right text-xs text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700">
              {report.pages} pages
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ComplianceReports;
