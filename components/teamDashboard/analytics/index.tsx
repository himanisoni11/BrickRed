import React, { useState, useEffect } from 'react';
import ViolationAnalysis from '../ViolationAnalysis';
import RepeatOffenders from '../RepeatOffenders';
import HighRiskZones from '../HighRiskZones';
import useOrgTheme from 'hooks/useOrgTheme';
import { useRouter } from 'next/router';
import DashboardHeader from '@/components/common/DashboardHeader';
import ComplianceOverview, {
  ComplianceData as UIComplianceData,
} from '@/components/common/ComplianceOverview';
import { useComplianceData } from 'hooks/useComplianceData';

export const Analytics: React.FC = () => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const { theme } = useOrgTheme(teamSlug);
  const primaryColor = theme?.primaryColor || '#16355D';

  // Fetch compliance data from API
  const {
    data: apiComplianceData,
    error,
    isLoading,
  } = useComplianceData(teamSlug);

  // Transform API compliance data to match expected format for ComplianceOverview
  const transformedComplianceData: UIComplianceData | undefined =
    React.useMemo(() => {
      if (!apiComplianceData) return undefined;

      // Create the expected format with ppeCompliance and activePpeItems
      return {
        overall: apiComplianceData.overall,
        ppeCompliance: {
          'Hard Hat': apiComplianceData.hardHat,
          Vest: apiComplianceData.vest,
          'Safety Glasses': apiComplianceData.safetyGlasses,
        },
        activePpeItems: ['Hard Hat', 'Vest', 'Safety Glasses'],
      };
    }, [apiComplianceData]);

  // Add state for current time
  const [currentTime, setCurrentTime] = useState<string>(
    new Date().toLocaleString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  );

  // Format today's date in the required format
  const formattedDate = new Date().toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  // Update time every minute
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(
        new Date().toLocaleString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        })
      );
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="bg-gray-100 dark:bg-backgroundColor min-h-screen relative">
      <DashboardHeader
        title="Analytics"
        primaryColor={primaryColor}
        showDatePicker={false}
        currentTime={currentTime}
        formattedDate={formattedDate}
      />

      <div
        className="px-2 sm:px-3 lg:px-4 relative"
        style={{ marginTop: '-100px' }}
      >
        <ComplianceOverview
          complianceData={transformedComplianceData}
          isLoading={isLoading}
          primaryColor={primaryColor}
          teamSlug={teamSlug} // Pass the teamSlug
        />

        <div className="space-y-6">
          <div>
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
                <ViolationAnalysis teamSlug={teamSlug} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            <div>
              <HighRiskZones />
            </div>
            <div>
              <RepeatOffenders />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
