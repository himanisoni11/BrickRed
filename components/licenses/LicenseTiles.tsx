import { FiRefreshCw, FiUsers, FiHome, FiShoppingCart } from 'react-icons/fi';
import { useTranslation } from 'next-i18next';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { License, LicenseStatus, PurchasedLicense } from 'types/license';

interface LicenseTilesProps {
  licenses: License[];
  purchasedLicenses: PurchasedLicense[] | undefined;
  isLoading: boolean;
  onEdit: (license: License) => void;
  onPurchase: (license: License) => void;
  onRefresh: () => void;
  mode: 'available' | 'purchased';
}

export const LicenseTiles = ({ 
  licenses, 
  purchasedLicenses, 
  isLoading, 
  onEdit, 
  onPurchase,
  onRefresh, 
  mode = 'purchased' // Default to purchased mode
}: LicenseTilesProps) => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { slug } = router.query;
  
  // Group purchased licenses by license ID to count them
  const groupedPurchasedLicenses = purchasedLicenses?.reduce((acc, current) => {
    const licenseId = current.License.id;
    if (!acc[licenseId]) {
      acc[licenseId] = {
        license: current.License,
        count: 1,
        purchases: [current],
        usedCount: current.userLicense?.length || 0
      };
    } else {
      acc[licenseId].count++;
      acc[licenseId].purchases.push(current);
      acc[licenseId].usedCount += current.userLicense?.length || 0;
    }
    return acc;
  }, {} as Record<string, {
    license: License, 
    count: number,
    purchases: PurchasedLicense[],
    usedCount: number
  }>);

  const getStatusColor = (status: LicenseStatus) => {
    switch (status) {
      case LicenseStatus.ACTIVE:
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case LicenseStatus.EXPIRED:
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case LicenseStatus.SUSPENDED:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case LicenseStatus.PENDING:
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
    }
  };

  // Helper function to format dates (both string and Date objects)
  const formatDate = (date: string | Date | null | undefined) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString();
  };

  // Calculate percentage of license usage
  const calculateUsagePercentage = (used: number, total: number) => {
    if (total === 0) return 0;
    return Math.min(Math.round((used / total) * 100), 100);
  };

  // Get color for usage bar based on percentage
  const getUsageColor = (percentage: number) => {
    if (percentage < 70) return 'bg-green-500';
    if (percentage < 90) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="skeleton h-32 rounded-lg w-full dark:bg-surfaceColor"></div>
        ))}
      </div>
    );
  }

  if (!purchasedLicenses || purchasedLicenses.length === 0) {
    return (
      <div className="p-5 text-center bg-gray-50 dark:bg-backgroundColor rounded-lg">
        <p className="text-gray-600 dark:text-textColor">{t('No Purchased Licenses Found')}</p>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-2">
          {t('Purchase licenses from the available licenses list below')}
        </p>
        <button 
          className="btn btn-ghost btn-circle mt-4 dark:text-textColor dark:hover:bg-surfaceColor"
          onClick={onRefresh}
          aria-label="Refresh"
        >
          <FiRefreshCw className="w-5 h-5" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <button 
          className="btn btn-ghost btn-sm btn-circle dark:text-textColor"
          onClick={onRefresh}
          aria-label="Refresh"
        >
          <FiRefreshCw className="w-4 h-4" />
        </button>
      </div>

      {/* Vertical layout for license tiles */}
      <div className="space-y-4">
        {Object.values(groupedPurchasedLicenses || {}).map((group) => {
          const license = group.license;
          const count = group.count;
          const purchasedLicense = group.purchases[0]; // Use first purchase for display
          const usedCount = group.usedCount || 0;
          const usagePercentage = calculateUsagePercentage(usedCount, count);
          const usageColor = getUsageColor(usagePercentage);
          
          return (
            <div 
              key={license.id} 
              className="border rounded-lg shadow-sm bg-white dark:bg-surfaceColor dark:border-gray-700 overflow-hidden w-full"
            >
              <div className="p-5">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-lg font-medium text-gray-800 dark:text-textColor">
                    {license.name}
                  </h3>
                  <span className={`text-xs font-medium px-2 py-1 rounded ${getStatusColor(license.status)}`}>
                    {t(license.status.toLowerCase())}
                  </span>
                </div>
                
                <div className="flex flex-wrap items-center justify-between mb-4">
                  <div className="text-2xl font-bold text-gray-900 dark:text-textColor">
                    ${license.price.toFixed(2)}
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {t(license.renewalPeriod.toLowerCase())}
                  </div>
                </div>
                
                {/* License usage progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium dark:text-textColor">
                      {t('License Usage')}
                    </span>
                    <span className="text-xs font-medium dark:text-textColor">
                      {usedCount} / {count} ({usagePercentage}%)
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                    <div 
                      className={`h-2 rounded-full ${usageColor}`} 
                      style={{ width: `${usagePercentage}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="space-y-2">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                      <span className="font-medium mr-2">{t('Type')}:</span>
                      {license.type}
                    </div>
                    
                    {purchasedLicense.expiresAt && (
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                        <span className="font-medium mr-2">{t('Expires')}:</span>
                        {formatDate(purchasedLicense.expiresAt)}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    {license.maxUsers && (
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                        <FiUsers className="w-4 h-4 mr-1" />
                        <span className="font-medium mr-1">{t('Max Users')}:</span>
                        {license.maxUsers}
                      </div>
                    )}

                    {license.maxLocations && (
                      <div className="flex items-center text-sm text-gray-600 dark:text-gray-300">
                        <FiHome className="w-4 h-4 mr-1" />
                        <span className="font-medium mr-1">{t('Max Locations')}:</span>
                        {license.maxLocations}
                      </div>
                    )}
                  </div>
                </div>

                {license.features && license.features.length > 0 && (
                  <div className="mb-4">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t('Features')}:</div>
                    <div className="flex flex-wrap gap-1">
                      {license.features.slice(0, 3).map((feature, idx) => (
                        <span key={idx} className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded dark:text-gray-300">
                          {feature}
                        </span>
                      ))}
                      {license.features.length > 3 && (
                        <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded dark:text-gray-300">
                          +{license.features.length - 3}
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="flex border-t border-gray-200 dark:border-gray-700">
                <button 
                  className="flex-1 py-2 text-center text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                  onClick={() => onPurchase(license)}
                >
                  <FiShoppingCart className="inline w-4 h-4 mr-1" />
                  {t('Buy More')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
