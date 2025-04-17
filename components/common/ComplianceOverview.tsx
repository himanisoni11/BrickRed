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
} from 'react-icons/fa6';
import { MdSafetyDivider } from 'react-icons/md';
import DashboardCard from './DashboardCard';
import DashboardSection from './DashboardSection';
import { useComplianceTotalCount } from 'hooks/useComplianceData';
import { useRouter } from 'next/router';

// Define compliance data interface - updated to support dynamic PPE items
export interface ComplianceData {
  overall: number;
  ppeCompliance: Record<string, number>;
  activePpeItems: string[];
}

interface ComplianceOverviewProps {
  complianceData: ComplianceData | undefined;
  isLoading: boolean;
  primaryColor: string;
  teamSlug?: string; // Add optional team slug parameter
}

// Define the card type interface to fix TypeScript errors
interface ComplianceCard {
  title: string;
  percentage: number;
  count: number;
  icon: React.ReactNode;
  showTotal?: boolean;
  trend: string;
}

const ComplianceOverview: React.FC<ComplianceOverviewProps> = ({
  complianceData,
  isLoading,
  primaryColor,
  teamSlug: propTeamSlug,
}) => {
  // Get team slug from props or router
  const router = useRouter();
  const routeTeamSlug = router.query.slug as string;
  const teamSlug = propTeamSlug || routeTeamSlug;

  // Use the hook to fetch total compliances count
  const { data: complianceCountData, isLoading: countLoading } =
    useComplianceTotalCount(teamSlug);

  // Get the total compliances count from the API or use fallback
  const totalCompliances = complianceCountData?.count || 150;

  const getIcon = (ppeType: string) => {
    switch (ppeType.toLowerCase()) {
      case 'overall compliance':
        return (
          <FiShield className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        );
      case 'hard hat':
        return (
          <FaHelmetSafety className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        );
      case 'vest':
        return <FaShirt className="h-6 w-6 text-gray-600 dark:text-gray-400" />;
      case 'gloves':
        return <FaHand className="h-6 w-6 text-gray-600 dark:text-gray-400" />;
      case 'safety glasses':
        return (
          <FaGlasses className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        );
      case 'steel toe boots':
      case 'steel-toe boots':
        return (
          <FaBootstrap className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        );
      case 'respiratory mask':
        return (
          <FaHeadSideMask className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        );
      case 'ear protection':
        return (
          <FaEarListen className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        );
      default:
        return (
          <MdSafetyDivider className="h-6 w-6 text-gray-600 dark:text-gray-400" />
        );
    }
  };

  // Prepare compliance cards configuration - dynamically based on all active PPE items
  const getComplianceCards = (): ComplianceCard[] => {
    if (!complianceData) return [];

    // Start with the overall compliance
    const cards: ComplianceCard[] = [
      {
        title: 'Overall Compliance',
        percentage: Number(complianceData.overall.toFixed(1)),
        count: Math.round((complianceData.overall / 100) * totalCompliances),
        icon: getIcon('Overall Compliance'),
        showTotal: true,
        trend: 'up',
      },
    ];

    // Add cards for each active PPE item
    if (complianceData.activePpeItems && complianceData.ppeCompliance) {
      complianceData.activePpeItems.forEach((ppeItem) => {
        const percentage = complianceData.ppeCompliance[ppeItem] || 0;

        cards.push({
          title: `${ppeItem} Compliance`,
          percentage: Number(percentage.toFixed(1)),
          count: Math.round((percentage / 100) * totalCompliances),
          icon: getIcon(ppeItem),
          showTotal: false,
          trend: percentage > 90 ? 'up' : percentage > 75 ? 'stable' : 'down',
        });
      });
    }

    // Return all cards - no limit
    return cards;
  };

  // Get the number of cards to determine grid layout
  const getCardCount = (): number => {
    if (!complianceData) return 4; // Default for skeleton loading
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

  return (
    <DashboardSection title="Overview">
      <div
        className="grid gap-2 mb-3 relative z-10"
        style={{
          gridTemplateColumns: calculateGridCols(),
          width: '100%', // Ensure the grid takes full width
        }}
      >
        {isComponentLoading
          ? // Skeleton loading state - show placeholders that take full width
            Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="bg-white dark:bg-surfaceColor rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 w-full h-24 animate-pulse"
              >
                <div className="flex p-3">
                  <div className="h-10 w-10 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  <div className="ml-3 space-y-2 w-full">
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                    <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))
          : complianceData &&
            getComplianceCards().map((card, index) => (
              <DashboardCard
                key={index}
                title={card.title}
                value={card.count}
                icon={card.icon}
                iconBgColor={`bg-${primaryColor}/10`}
                iconColor="text-gray-600 dark:text-gray-400"
                valueSuffix={
                  card.showTotal ? (
                    <span className="whitespace-nowrap">
                      {' '}
                      / {totalCompliances}
                    </span>
                  ) : null
                }
                showProgressBar={true}
                progressPercentage={card.percentage}
                progressBarColor={primaryColor}
                height="h-auto"
              />
            ))}
      </div>
    </DashboardSection>
  );
};

export default ComplianceOverview;
