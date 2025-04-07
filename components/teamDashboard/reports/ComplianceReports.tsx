import React, { useState } from 'react';
import { 
  FiDownload, 
  FiMail, 
  FiCalendar, 
  FiFilter, 
  FiFileText, 
  FiGrid, 
  FiBarChart2
} from 'react-icons/fi';
import { getReportData, Report } from './reportsData';

interface ComplianceReportsProps {
  // You can add props here as needed
}

const ComplianceReports: React.FC<ComplianceReportsProps> = () => {
  const [activeTab, setActiveTab] = useState('Saved Reports');
  const [reports, setReports] = useState<Report[]>(getReportData());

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

  return (
    <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md">
      <div className="px-4 py-3 sm:px-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-textColor">
          Compliance Reports
        </h3>
        <button className="bg-gray-800 dark:bg-gray-700 hover:bg-gray-700 dark:hover:bg-gray-600 text-white font-semibold py-2 px-4 rounded focus:outline-none focus:shadow-outline text-sm">
          Generate New Report
        </button>
      </div>
      
      <div className="px-4 py-2 sm:px-6 border-b border-gray-200 dark:border-gray-700">
        <nav className="flex space-x-0">
          {['Saved Reports', 'Scheduled Reports', 'Report Templates', 'Generate Report'].map((tab) => (
            <button
              key={tab}
              className={`${
                activeTab === tab
                  ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-textColor border-b-2 border-indigo-500 dark:border-indigo-400'
                  : 'bg-white dark:bg-surfaceColor text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
              } px-3 py-2 text-sm font-medium focus:outline-none`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
      
      <div className="px-4 py-3 sm:px-6 border-b border-gray-200 dark:border-gray-700 flex items-center space-x-4">
        <div className="relative">
          <input
            type="text"
            className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-full sm:text-sm border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-200 rounded-md"
            placeholder="Date Range"
          />
          <span className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
            <FiCalendar className="h-4 w-4 text-gray-400" />
          </span>
        </div>
        <button className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900">
          <FiFilter className="-ml-1 mr-2 h-5 w-5 text-gray-500 dark:text-gray-400" />
          Filter
        </button>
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
              <button className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-gray-900">
                <FiDownload className="mr-2" /> Download
              </button>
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
