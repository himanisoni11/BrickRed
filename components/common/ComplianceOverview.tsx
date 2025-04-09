import React from 'react';
import { FiShield } from 'react-icons/fi';
import { FaHand, FaHelmetSafety, FaShirt } from 'react-icons/fa6';
import DashboardCard from './DashboardCard';
import DashboardSection from './DashboardSection';

// Define compliance data interface
export interface ComplianceData {
  overall: number;
  hardHat: number;
  vest: number;
  safetyGlasses: number;
}

interface ComplianceOverviewProps {
  complianceData: ComplianceData | undefined;
  isLoading: boolean;
  primaryColor: string;
}

const ComplianceOverview: React.FC<ComplianceOverviewProps> = ({ 
  complianceData, 
  isLoading,
  primaryColor
}) => {
  const totalAttendance = 250;

  const getIcon = (title: string) => {
    switch (title) {
      case 'Overall Compliance':
        return <FiShield className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
      case 'Hard Hat Compliance':
        return <FaHelmetSafety className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
      case 'Vest Compliance':
        return <FaShirt className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
      case 'Safety Gloves Compliance':
      case 'Safety Glasses Compliance':
        return <FaHand className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
      default:
        return <FiShield className="h-7 w-7 text-gray-600 dark:text-gray-400" />;
    }
  };

  // Prepare compliance cards configuration
  const getComplianceCards = () => {
    if (!complianceData) return [];
    
    return [
      {
        title: 'Overall Compliance',
        percentage: Number(complianceData.overall.toFixed(1)),
        count: Math.round((complianceData.overall / 100) * totalAttendance),
        icon: getIcon('Overall Compliance'),
        showTotal: true,
        trend: 'up'
      },
      {
        title: 'Hard Hat Compliance',
        percentage: Number(complianceData.hardHat.toFixed(1)),
        count: Math.round((complianceData.hardHat / 100) * totalAttendance),
        icon: getIcon('Hard Hat Compliance'),
        trend: 'up'
      },
      {
        title: 'Vest Compliance',
        percentage: Number(complianceData.vest.toFixed(1)),
        count: Math.round((complianceData.vest / 100) * totalAttendance),
        icon: getIcon('Vest Compliance'),
        trend: 'down'
      },
      {
        title: complianceData.safetyGlasses ? 'Safety Glasses Compliance' : 'Safety Gloves Compliance',
        percentage: Number(complianceData.safetyGlasses.toFixed(1)),
        count: Math.round((complianceData.safetyGlasses / 100) * totalAttendance),
        icon: getIcon('Safety Glasses Compliance'),
        trend: 'stable'
      }
    ];
  };

  return (
    <DashboardSection title="Overview">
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
          getComplianceCards().map((card, index) => (
            <DashboardCard
              key={index}
              title={card.title}
              value={card.count}
              valueSuffix={card.showTotal ? `/ ${totalAttendance} Total Attendance` : undefined}
              icon={card.icon}
              showProgressBar={true}
              progressPercentage={card.percentage}
              progressBarColor={primaryColor}
              height="h-auto"
            />
          ))
        )}
      </div>
    </DashboardSection>
  );
};

export default ComplianceOverview;
