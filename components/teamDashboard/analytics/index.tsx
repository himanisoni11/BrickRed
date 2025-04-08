import React, { useState, useEffect } from 'react';
import ViolationAnalysis from '../ViolationAnalysis';
import RepeatOffenders from '../RepeatOffenders';
import HighRiskZones from '../HighRiskZones';
import useOrgTheme from 'hooks/useOrgTheme';
import { useRouter } from 'next/router';
import { FiShield, FiLoader, FiAlertTriangle, FiEye } from 'react-icons/fi';
import { FaHand, FaHelmetSafety, FaShirt } from 'react-icons/fa6';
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

  // Update ComplianceCard to match PPE Dashboard
  const ComplianceCard = ({ title, percentage, trend }: { title: string; percentage: number; trend?: string }) => {
    const getIcon = () => {
      switch (title) {
        case 'Overall Compliance':
          return <FiShield className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
        case 'Hard Hat Compliance':
          return <FaHelmetSafety className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
        case 'Vest Compliance':
          return <FaShirt className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
        case 'Safety Glasses Compliance':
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
                  <span className="text-xs text-gray-500 font-medium">/ {totalAttendance} Total Attendance</span>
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

        {/* Main content area with restructured grid layout */}
        <div className="space-y-6">
          {/* Full-width graph section */}
          <div>
            {/* Compliance Trends Section - removed background */}
            <div className="mb-6">
              <div className="px-4 py-2 sm:px-1">
                <h3 className="text-2xl leading-6 font-semibold text-black dark:text-textColor">
                  PPE Compliance Trends
                </h3>
                <p className="mt-1 text-sm text-gray-500 dark:text-textColor">
                  Smart insight of current performance of your work
                </p>
              </div>
              <div className="bg-white dark:bg-surfaceColor shadow overflow-hidden rounded-md p-6">
                <ViolationAnalysis />
              </div>
            </div>
          </div>

          {/* Two column layout for High Risk Zones and Repeat Offenders */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {/* Left column for High Risk Zones */}
            <div>
              <HighRiskZones />
            </div>

            {/* Right column for Repeat Offenders */}
            <div>
              <RepeatOffenders />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
