import React from 'react';
import { FinancialData } from 'hooks/herdManagement/financial/useFinancial';

interface PastureAnalyticsProps {
  analytics?: FinancialData['pastures'];
  currency: string;
}

export default function PastureAnalytics({ analytics, currency }: PastureAnalyticsProps) {
  if (!analytics) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded mb-4 w-1/4"></div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
      <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Pasture Utilization
      </h2>
      
      <div className="space-y-4">
        {analytics.analytics.map((pasture) => (
          <div key={pasture.id} className="border-b border-gray-200 dark:border-gray-700 pb-4 last:border-b-0">
            <div className="flex justify-between items-center mb-2">
              <h3 className="font-medium text-gray-900 dark:text-white">
                {pasture.name}
              </h3>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {pasture.currentAnimals} / {pasture.maxCapacity || 'No limit'}
              </span>
            </div>
            
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
              <div
                className="bg-blue-600 h-2 rounded-full"
                style={{ width: `${Math.min(pasture.utilizationRate, 100)}%` }}
              ></div>
            </div>
            
            <div className="flex justify-between text-sm text-gray-600 dark:text-gray-300">
              <span>{pasture.utilizationRate.toFixed(1)}% utilized</span>
              <span>{pasture.sizeAcres} acres</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
