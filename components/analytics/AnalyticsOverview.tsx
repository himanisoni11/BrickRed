import React from 'react';
import { AnalyticsData } from 'hooks/herdManagement/useAnalytics';

interface AnalyticsOverviewProps {
  analytics?: AnalyticsData;
  currency: string;
}

export default function AnalyticsOverview({ analytics, currency }: AnalyticsOverviewProps) {
  if (!analytics) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 animate-pulse">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded mb-2"></div>
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded"></div>
          </div>
        ))}
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  const cards = [
    {
      title: 'Total Animals',
      value: analytics.overview.totalAnimals.toString(),
      subtitle: `${analytics.overview.activeAnimals} active`,
    },
    {
      title: 'Total Pastures',
      value: analytics.overview.totalPastures.toString(),
      subtitle: `Avg. utilization: ${analytics.pastures.averageUtilization.toFixed(1)}%`,
    },
    {
      title: 'Average Weight',
      value: `${analytics.overview.averageWeight} lbs`,
      subtitle: 'Current herd average',
    },
    {
      title: 'Monthly Profit',
      value: formatCurrency(analytics.overview.monthlyProfit),
      subtitle: `Revenue: ${formatCurrency(analytics.overview.monthlyRevenue)}`,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <div key={index} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
          <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">
            {card.title}
          </h3>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
            {card.value}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {card.subtitle}
          </p>
        </div>
      ))}
    </div>
  );
}