import React from 'react';
import { FiShield } from 'react-icons/fi';
import {
  FaHand,
  FaHelmetSafety,
  FaShirt,
  FaGlasses,
  FaBootstrap,
  FaHeadSideMask,
  FaEarListen,
  FaHandBackFist,
} from 'react-icons/fa6';
import { MdSafetyDivider } from 'react-icons/md';
import DashboardCard from './DashboardCard';
import DashboardSection from '../shared/DashboardSection';
import { useComplianceTotalCount } from 'hooks/useComplianceData';
import { DateRange } from './calendar';
import { useRouter } from 'next/router';
import type { ComplianceData, ComplianceCard } from '../../types/compliance';

interface ComplianceOverviewProps {
  complianceData: ComplianceData | undefined;
  isLoading: boolean;
  primaryColor: string;
  teamSlug?: string;
  selectedDate?: Date;
  selectedDateRange?: DateRange;
}

const ComplianceOverview: React.FC<ComplianceOverviewProps> = ({
  complianceData,
  isLoading,
  primaryColor,
  teamSlug: propTeamSlug,
  selectedDate,
  selectedDateRange,
}) => {
  // Get team slug from props or router
  const router = useRouter();
  const routeTeamSlug = router.query.slug as string;
  const teamSlug = propTeamSlug || routeTeamSlug;

  // Use the hook to fetch total compliances count with selected date or range
  const { data: complianceCountData, isLoading: countLoading } =
    useComplianceTotalCount(teamSlug, selectedDate, selectedDateRange);

  // Get the total compliances count from the API or use fallback
  const totalCompliances = complianceCountData?.count || 0;

  // Check if we have no compliance data for the selected date
  const hasNoDataForDate =
    !isLoading &&
    complianceData &&
    complianceData.overall === 0 &&
    totalCompliances === 0;

  const getIcon = (ppeType: string) => {
    switch (ppeType.trim().toLowerCase()) {
      case 'overall compliance':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FiShield className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'hard hat':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaHelmetSafety className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'vest':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaShirt className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'safety gloves':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaHandBackFist className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'safety glasses':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaGlasses className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'steel-toe boots':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaBootstrap className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'respiratory mask':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaHeadSideMask className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'ear protection':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaEarListen className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      case 'face shield':
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <FaHeadSideMask className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
      default:
        return (
          <span
            className="inline-flex items-center justify-center rounded-full border border-borderColor dark:border-borderColor bg-backgroundColor dark:bg-backgroundColor"
            style={{ width: 44, height: 44 }}
          >
            <MdSafetyDivider className="h-6 w-6 text-gray-600 dark:text-gray-400" />
          </span>
        );
    }
  };

  // Prepare compliance cards configuration - simplified to use API data directly
  const getComplianceCards = (): ComplianceCard[] => {
    if (!complianceData || !complianceData.ppeCompliance) return [];

    const noData = totalCompliances === 0;
    const rawPercentage = noData ? 0 : complianceData.overall || 0;
    const displayPercentage = Math.min(99.9, Number(rawPercentage.toFixed(1)));
    const baseCount = noData
      ? 0
      : Math.floor((rawPercentage / 100) * totalCompliances);

    // Multiply by number of active PPE items for total compliance checks
    const totalComplianceChecks =
      baseCount * (complianceData.activePpeItems?.length || 1);

    const cards: ComplianceCard[] = [
      {
        title: 'Overall Compliance',
        percentage: displayPercentage,
        count: totalComplianceChecks, // Now shows total PPE compliance checks
        icon: getIcon('Overall Compliance'),
        showTotal: true,
        trend: 'up',
      },
    ];

    // Add cards for each PPE item returned by API
    if (complianceData.activePpeItems && complianceData.ppeCompliance) {
      complianceData.activePpeItems.forEach((ppeItem) => {
        const percentage = noData
          ? 0
          : complianceData.ppeCompliance[ppeItem] || 0;
        const count = noData
          ? 0
          : Math.floor((percentage / 100) * totalCompliances);

        cards.push({
          title: `${ppeItem} Compliance`,
          percentage: Math.min(99.9, Number(percentage.toFixed(1))),
          count: count,
          icon: getIcon(ppeItem),
          showTotal: false,
          trend: percentage > 90 ? 'up' : percentage > 75 ? 'stable' : 'down',
        });
      });
    }

    return cards;
  };

  // Get the number of cards to determine grid layout
  const getCardCount = (): number => {
    if (!complianceData || !complianceData.activePpeItems) return 4; // Default for skeleton loading
    return 1 + (complianceData.activePpeItems?.length || 0);
  };

  // Calculate the best grid columns to distribute cards evenly
  const calculateGridCols = (): string => {
    const cardCount = getCardCount();

    // For fewer cards, use their exact count
    if (cardCount <= 4) {
      return `repeat(${cardCount}, 1fr)`;
    }

    // Find the most appropriate grid layout for the cards
    // Try to find a divisor that will create a balanced grid
    if (cardCount % 4 === 0) return 'repeat(4, 1fr)';
    if (cardCount % 3 === 0) return 'repeat(3, 1fr)';
    if (cardCount % 5 === 0) return 'repeat(5, 1fr)';
    if (cardCount % 2 === 0) return 'repeat(4, 1fr)'; // Even numbers work well in 4 columns

    // For prime numbers or other counts, use a layout that covers the full width
    if (cardCount <= 5) return 'repeat(5, 1fr)';
    if (cardCount <= 6) return 'repeat(6, 1fr)';
    if (cardCount <= 8) return 'repeat(4, 1fr)'; // 7 or 8 items in 4 columns
    if (cardCount <= 10) return 'repeat(5, 1fr)'; // 9 or 10 items in 5 columns

    return 'repeat(6, 1fr)'; // For larger counts, use 6 columns
  };

  // Combined loading state
  const isComponentLoading = isLoading || countLoading;

  // Get placeholder card count for loading state
  const getLoadingPlaceholderCount = (): number => {
    // If we have data but it's refreshing, use the actual card count
    if (complianceData && complianceData.activePpeItems) {
      return 1 + complianceData.activePpeItems.length;
    }

    // Default to 4 placeholder cards when no data is available yet
    return 4;
  };

  return (
    <DashboardSection
      title="Overview"
      selectedDate={selectedDate}
      dynamicDateTitle={true}
    >
      <div
        className="grid gap-2 mb-3 relative z-10"
        style={{
          gridTemplateColumns: calculateGridCols(),
          width: '100%', // Ensure the grid takes full width
        }}
      >
        {isComponentLoading
          ? // Skeleton loading state - show placeholders that match the layout
            Array.from({ length: getLoadingPlaceholderCount() }).map(
              (_, index) => (
                <div
                  key={index}
                  className="bg-white dark:bg-surfaceColor rounded-xl shadow-sm border border-borderColor dark:border-borderColor w-full h-[84px] animate-pulse"
                >
                  <div className="flex p-3 items-center">
                    <div className="h-12 w-12 bg-gray-200 dark:bg-gray-700 rounded-full flex-shrink-0 border border-borderColor dark:border-borderColor"></div>
                    <div className="ml-3 space-y-2 w-full">
                      <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                      <div className="mt-3 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full w-full"></div>
                    </div>
                  </div>
                </div>
              )
            )
          : complianceData &&
            getComplianceCards().map((card, index) => (
              <div
                key={index}
                className="border border-borderColor dark:border-borderColor rounded-xl h-full"
              >
                <DashboardCard
                  title={card.title}
                  value={card.count || 0}
                  icon={card.icon}
                  iconBgColor={`bg-${primaryColor}/10`}
                  iconColor="text-gray-600 dark:text-gray-400"
                  valueSuffix={
                    card.showTotal ? (
                      <span className="whitespace-nowrap">
                        {' '}
                        /{' '}
                        {(totalCompliances || 0) *
                          (complianceData?.activePpeItems?.length || 1)}
                      </span>
                    ) : null
                  }
                  showProgressBar={true}
                  progressPercentage={card.percentage || 0}
                  progressBarColor={primaryColor}
                  height="h-auto"
                />
              </div>
            ))}
      </div>
    </DashboardSection>
  );
};

export default ComplianceOverview;
