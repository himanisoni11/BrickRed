import React from 'react';
import ComplianceReports from './ComplianceReports';

export const Reports: React.FC = () => {
  return (
    <div className="bg-gray-100 dark:bg-backgroundColor min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md mb-6">
        <h2 className="text-lg leading-6 font-medium text-gray-900 dark:text-textColor p-4 border-b border-gray-200 dark:border-gray-700">
          Reports Dashboard
        </h2>
        <div className="p-6">
          <ComplianceReports />
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md">
          <h2 className="text-lg leading-6 font-medium text-gray-900 dark:text-textColor p-4 border-b border-gray-200 dark:border-gray-700">
            Report Scheduling
          </h2>
          <div className="p-6">
            <p className="text-gray-700 dark:text-gray-300">Configure automated report delivery to stakeholders.</p>
            <button className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Schedule a Report
            </button>
          </div>
        </div>
        
        <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md">
          <h2 className="text-lg leading-6 font-medium text-gray-900 dark:text-textColor p-4 border-b border-gray-200 dark:border-gray-700">
            Custom Report Builder
          </h2>
          <div className="p-6">
            <p className="text-gray-700 dark:text-gray-300">Create customized reports with specific metrics and visualizations.</p>
            <button className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
              Create Custom Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
