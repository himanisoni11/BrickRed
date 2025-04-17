import React, { useState } from 'react';
import ComplianceReports from './ComplianceReports';
import ButtonFromTheme from '../../shared/ButtonFromTheme';

export const Reports: React.FC = () => {
  // const [activeTab, setActiveTab] = useState('compliance');
  
  // const renderReportActions = () => (
  //   <div className="flex flex-wrap gap-2 mb-4">
  //     <ButtonFromTheme
  //       className={`py-2 px-4 text-sm font-medium rounded-md ${activeTab === 'compliance' ? '' : 'outline'}`}
  //       onClick={() => setActiveTab('compliance')}
  //     >
  //       Compliance Summary
  //     </ButtonFromTheme>
  //     <ButtonFromTheme
  //       className={`py-2 px-4 text-sm font-medium rounded-md ${activeTab === 'violation' ? '' : 'outline'}`}
  //       onClick={() => setActiveTab('violation')}
  //       icon={<FiBarChart2 className="mr-2" />}
  //       outline={activeTab !== 'violation'}
  //     >
  //       Violation Trends
  //     </ButtonFromTheme>
  //     <ButtonFromTheme
  //       className={`py-2 px-4 text-sm font-medium rounded-md ${activeTab === 'offenders' ? '' : 'outline'}`}
  //       onClick={() => setActiveTab('offenders')}
  //       icon={<FiUsers className="mr-2" />}
  //       outline={activeTab !== 'offenders'}
  //     >
  //       Repeat Offenders
  //     </ButtonFromTheme>
  //     <ButtonFromTheme
  //       className={`py-2 px-4 text-sm font-medium rounded-md ${activeTab === 'zones' ? '' : 'outline'}`}
  //       onClick={() => setActiveTab('zones')}
  //       icon={<FiMap className="mr-2" />}
  //       outline={activeTab !== 'zones'}
  //     >
  //       Zone Analysis
  //     </ButtonFromTheme>
  //   </div>
  // );

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8">
      <div className="overflow-hidden mb-6">
        <h2 className="text-xl md:text-2xl lg:text-3xl leading-tight font-semibold text-gray-900 dark:text-textColor p-4 border-gray-200 dark:border-gray-700">
          Reports Dashboard
        </h2>
        
        {/* {renderReportActions()} */}
        
        <div className="p-0">
          <ComplianceReports />
        </div>
      </div>
      
      {/* <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md">
          <h2 className="text-lg md:text-xl lg:text-2xl leading-tight text-gray-900 dark:text-textColor p-4 border-b border-gray-200 dark:border-gray-700">
            Report Scheduling
          </h2>
          <div className="p-6">
            <p className="text-gray-700 dark:text-gray-300">Schedule daily, weekly, or monthly reports to be automatically generated.</p>
            <ButtonFromTheme 
              className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-md shadow-sm"
            >
              Schedule a Report
            </ButtonFromTheme>
          </div>
        </div>
        
        <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md">
          <h2 className="text-lg md:text-xl lg:text-2xl leading-tight text-gray-900 dark:text-textColor p-4 border-b border-gray-200 dark:border-gray-700">
            Custom Report Builder
          </h2>
          <div className="p-6">
            <p className="text-gray-700 dark:text-gray-300">Create customized reports for specific zones, time periods, or compliance categories.</p>
            <ButtonFromTheme 
              className="mt-4 inline-flex items-center px-4 py-2 text-sm font-medium rounded-md shadow-sm"
            >
              Create Custom Report
            </ButtonFromTheme>
          </div>
        </div>
      </div> */}
    </div>
  );
};

export default Reports;
