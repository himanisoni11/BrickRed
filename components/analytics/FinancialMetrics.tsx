import React from 'react';
import { AnalyticsData } from 'hooks/herdManagement/useAnalytics';

interface FinancialMetricsProps {
  analytics?: AnalyticsData;
  currency: string;
}

export default function FinancialMetrics({ analytics, currency }: FinancialMetricsProps) {
  if (!analytics) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4 w-1/4 animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Financial Summary
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
          <p className="text-sm text-green-600 dark:text-green-400 font-medium">Revenue</p>
          <p className="text-xl font-bold text-green-700 dark:text-green-300">
            {formatCurrency(analytics.financial.monthlyRevenue)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
        </div>
        
        <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400 font-medium">Costs</p>
          <p className="text-xl font-bold text-red-700 dark:text-red-300">
            {formatCurrency(analytics.financial.monthlyCosts)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
        </div>
        
        <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">Profit</p>
          <p className="text-xl font-bold text-blue-700 dark:text-blue-300">
            {formatCurrency(analytics.financial.monthlyProfit)}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400">This month</p>
        </div>
      </div>

      <div>
        <h3 className="text-md font-medium text-gray-900 dark:text-white mb-3">
          6-Month Trend
        </h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Month
                </th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Revenue
                </th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Costs
                </th>
                <th className="px-3 py-2 text-right text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                  Events
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {analytics.financial.trends.map((trend, index) => (
                <tr key={index}>
                  <td className="px-3 py-2 text-sm text-gray-900 dark:text-white">
                    {trend.month}
                  </td>
                  <td className="px-3 py-2 text-sm text-right text-gray-900 dark:text-white">
                    {formatCurrency(trend.revenue)}
                  </td>
                  <td className="px-3 py-2 text-sm text-right text-gray-900 dark:text-white">
                    {formatCurrency(trend.costs)}
                  </td>
                  <td className="px-3 py-2 text-sm text-right text-gray-500 dark:text-gray-400">
                    {trend.purchases + trend.sales + trend.births + trend.treatments}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
          