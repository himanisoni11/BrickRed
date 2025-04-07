import React, { useState, useEffect } from 'react';
import ViolationAnalysis from '../ViolationAnalysis';
import RepeatOffenders from '../RepeatOffenders';
import useOrgTheme from 'hooks/useOrgTheme';
import { useRouter } from 'next/router';
import { FiShield, FiLoader, FiAlertTriangle, FiEye } from 'react-icons/fi';
import useSWR from 'swr';
import fetcher from '@/lib/fetcher';
import DashboardHeader from '@/components/common/DashboardHeader';

// Interface for compliance data
interface ComplianceData {
  overall: number;
  hardHat: number;
  vest: number;
  safetyGlasses: number;
}

export const Analytics: React.FC = () => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const { theme } = useOrgTheme(teamSlug);
  const primaryColor = theme?.primaryColor || '#16355D';
  
  // Fetch compliance data from API
  const { data: complianceData, error, isLoading } = useSWR<ComplianceData>(
    '/api/compliance-data',
    fetcher,
    {
      refreshInterval: 30000, // Refresh every 30 seconds
      fallbackData: {
        overall: 87.5,
        hardHat: 92.3,
        vest: 85.7,
        safetyGlasses: 78.4
      }
    }
  );
  
  // Add state for current time
  const [currentTime, setCurrentTime] = useState<string>(
    new Date().toLocaleString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    })
  );
  
  // Format today's date in the required format
  const formattedDate = new Date().toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  });
  
  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleString('en-US', { 
          hour: 'numeric', 
          minute: '2-digit',
          hour12: true 
        })
      );
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  // Reuse the same ComplianceCard component from PPEDashboard
  const ComplianceCard = ({ title, percentage, trend }: { title: string; percentage: number; trend?: string }) => {
    const getIcon = () => {
      switch (title) {
        case 'Overall Compliance':
          return <FiShield className="h-7 w-7 text-black dark:text-white" />;
        case 'Hard Hat Compliance':
          return <FiLoader className="h-7 w-7 text-black dark:text-white" />;
        case 'Vest Compliance':
          return <FiAlertTriangle className="h-7 w-7 text-black dark:text-white" />;
        case 'Safety Glasses Compliance':
          return <FiEye className="h-7 w-7 text-black dark:text-white" />;
        default:
          return <FiShield className="h-7 w-7 text-black dark:text-white" />;
      }
    };

    const getProgressColor = () => {
      if (percentage >= 95) return 'bg-green-500';
      if (percentage >= 85) return 'bg-primary';
      if (percentage >= 70) return 'bg-yellow-500';
      return 'bg-red-500';
    };

    const totalAttendance = 250;
    const compliantCount = Math.round((percentage / 100) * totalAttendance);

    return (
      <div className="relative bg-white dark:bg-surfaceColor rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 w-full flex flex-col h-28">
        <div className="flex p-2 pb-0">
          <div className="flex-shrink-0 mr-2">
            <div
              className="rounded-full flex items-center justify-center h-12 w-12 bg-[#1D62F0]/10 dark:bg-gray-700"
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

        <div className="px-2.5 pb-2.5 w-full mt-1">
          <div className="flex justify-end mb-0.5">
            <span className="text-sm font-thin text-gray-900 dark:text-textColor">{Math.round(percentage)}%</span>
          </div>

          <div className="bg-gray-200 dark:bg-gray-700 h-1.5 w-full overflow-hidden rounded-full">
            <div
              className={`${getProgressColor()} h-1.5 transition-all duration-500 ease-in-out`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-gray-100 dark:bg-backgroundColor min-h-screen relative">
      <DashboardHeader 
        title="Analytics"
        primaryColor={primaryColor}
        showDatePicker={false}
        currentTime={currentTime}
        formattedDate={formattedDate}
      />

      <div className="px-2 sm:px-3 lg:px-4 relative" style={{ marginTop: '-100px' }}>
        <div className="mb-3">
          <h2 className="text-xl font-thin text-white mb-1 ml-1">Overview</h2>
        </div>
        
        {/* Compliance Cards - show loading state or data */}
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
                title="Safety Glasses Compliance" 
                percentage={Number(complianceData.safetyGlasses.toFixed(1))} 
                trend="stable" 
              />
            </>
          )}
        </div>

        {/* Main content area with grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3 mb-6">
          {/* Left content (col-span-3) */}
          <div className="lg:col-span-3">
            {/* Compliance Trends Section */}
            <div className="overflow-hidden rounded-md mb-6">
              <div className="px-4 py-2 sm:px-1">
                <h3 className="text-2xl leading-6 font-semibold text-black dark:text-textColor">
                  PPE Compliance Trends
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-textColor">
                  Smart insight of current performance of your work
                </p>
              </div>
              <div className="p-6">
                <ViolationAnalysis />
              </div>
            </div>
          </div>

          {/* Right content (col-span-1) */}
          <div className="lg:col-span-1">
            <RepeatOffenders />
          </div>
        </div>
      </div>
    </div>
  );
};
