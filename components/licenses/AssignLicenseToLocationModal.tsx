import { useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { FiX, FiAlertCircle } from 'react-icons/fi';
import { License, PurchasedLicense } from 'types/license';
import useLocations from 'hooks/useLocationHooks';

interface AssignLicenseToLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  license: License;
  purchasedLicense: PurchasedLicense;
  teamSlug: string;
  onSuccess: () => void;
}

interface Location {
  id: string;
  name: string;
  address?: string;
  isAssigned?: boolean;
}

export const AssignLicenseToLocationModal = ({
  isOpen,
  onClose,
  license,
  purchasedLicense,
  teamSlug,
  onSuccess
}: AssignLicenseToLocationModalProps) => {
  const { t } = useTranslation('common');
  const { locations, isLoading } = useLocations(teamSlug);
  
  const [selectedLocations, setSelectedLocations] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Calculate how many licenses are available to assign
  const maxAssignable = purchasedLicense.quantity || 1;
  const usedCount = purchasedLicense.userLicense?.length || 0;
  const availableCount = maxAssignable - usedCount;
  
  // Reset selected locations when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedLocations([]);
      setError(null);
    }
  }, [isOpen]);
  
  const handleLocationToggle = (locationId: string) => {
    setSelectedLocations(prev => {
      // If already selected, remove it
      if (prev.includes(locationId)) {
        return prev.filter(id => id !== locationId);
      }
      // If not selected, add it if we haven't reached the max
      if (prev.length < availableCount) {
        return [...prev, locationId];
      }
      // Show error if trying to select more than available
      setError(t('You can only assign up to {{count}} locations', { count: availableCount }));
      return prev;
    });
  };
  
  const handleSave = async () => {
    try {
      // Example API call to assign licenses to locations
      // This would need to be implemented on your backend
      const response = await fetch(`/api/teams/${teamSlug}/licenses/${purchasedLicense.id}/assign`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ locationIds: selectedLocations }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to assign license');
      }
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Error assigning license to locations:', error);
      setError(t('Failed to assign license to locations'));
    }
  };
  
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 dark:bg-gray-900 opacity-75"></div>
        </div>

        <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
        
        <div className="inline-block align-bottom bg-white dark:bg-backgroundColor rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="absolute top-0 right-0 pt-4 pr-4">
            <button
              type="button"
              className="text-gray-400 hover:text-gray-500 dark:text-gray-300 dark:hover:text-gray-200 focus:outline-none"
              onClick={onClose}
            >
              <span className="sr-only">Close</span>
              <FiX className="h-6 w-6" />
            </button>
          </div>
          
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                <h3 className="text-lg leading-6 font-medium text-gray-900 dark:text-textColor">
                  {t('Assign {{name}} to Locations', { name: license.name })}
                </h3>
                
                <div className="mt-4">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                    {t('You can assign up to {{count}} locations', { count: availableCount })}
                  </p>
                  
                  {error && (
                    <div className="mb-4 p-2 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/30 rounded-md text-red-800 dark:text-red-300 text-sm flex items-center">
                      <FiAlertCircle className="mr-2 flex-shrink-0" />
                      {error}
                    </div>
                  )}
                  
                  <div className="max-h-60 overflow-y-auto pr-1">
                    {isLoading ? (
                      <div className="py-4 text-center text-gray-500 dark:text-gray-400">
                        {t('Loading locations...')}
                      </div>
                    ) : locations && locations.length > 0 ? (
                      <div className="space-y-2">
                        {locations.map((location: Location) => (
                          <div key={location.id} className="flex items-center p-2 border border-gray-100 dark:border-gray-800 rounded-lg">
                            <input
                              type="checkbox"
                              id={`location-${location.id}`}
                              checked={selectedLocations.includes(location.id)}
                              onChange={() => handleLocationToggle(location.id)}
                              disabled={!selectedLocations.includes(location.id) && selectedLocations.length >= availableCount}
                              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 dark:border-gray-700 rounded"
                            />
                            <label htmlFor={`location-${location.id}`} className="ml-3 block text-sm font-medium text-gray-700 dark:text-gray-300">
                              {location.name}
                              {location.address && (
                                <span className="text-xs text-gray-500 dark:text-gray-400 block mt-0.5">
                                  {location.address}
                                </span>
                              )}
                            </label>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="py-4 text-center text-gray-500 dark:text-gray-400">
                        {t('No locations found')}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-gray-50 dark:bg-surfaceColor px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-primary-600 text-base font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={handleSave}
              disabled={selectedLocations.length === 0}
            >
              {t('Save')}
            </button>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 dark:border-gray-700 shadow-sm px-4 py-2 bg-white dark:bg-surfaceColor text-base font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={onClose}
            >
              {t('Cancel')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
