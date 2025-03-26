import { useRouter } from 'next/router';
import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { AddLicenseModal } from './AddLicenseModal';
import { EditLicenseModal } from './EditLicenseModal';
import { PurchaseLicenseModal } from './PurchaseLicenseModal';
import { useLicenses } from 'hooks/useLicenses';
import { usePurchasedLicenses } from 'hooks/usePurchasedLicenses';
import { License, PurchasedLicense } from 'types/license';
import { LicenseTiles } from './LicenseTiles';
import { FiSearch, FiRefreshCw } from 'react-icons/fi';
import { AssignLicenseToLocationModal } from './AssignLicenseToLocationModal';

export const Licenses = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { slug } = router.query;

  const { licenses, isLoading, mutate } = useLicenses(slug as string);
  const { purchasedLicenses, isLoading: isPurchasedLoading, mutate: mutatePurchased } = usePurchasedLicenses(slug as string);

  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [selectedPurchasedLicense, setSelectedPurchasedLicense] = useState<PurchasedLicense | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);

  // Search state for both sections
  const [purchasedSearchTerm, setPurchasedSearchTerm] = useState('');

  const handleEdit = (license: License) => {
    setSelectedLicense(license);
    setIsEditModalOpen(true);
  };

  const handlePurchase = (license: License) => {
    setSelectedLicense(license);
    setIsPurchaseModalOpen(true);
  };

  const handleRefresh = () => {
    mutate();
    mutatePurchased();
  };

  const handleAssignToLocation = (license: License, purchasedLicense: PurchasedLicense) => {
    setSelectedLicense(license);
    setSelectedPurchasedLicense(purchasedLicense);
    setIsAssignModalOpen(true);
  };

  return (
    <div className="container mx-auto py-6 md:py-10 px-3 md:px-4 transition-colors">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 md:mb-8">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-textColor mb-4 sm:mb-0">
          {t('Licenses')}
        </h1>
      </div>

      <div className="mb-8 md:mb-12 bg-white dark:bg-backgroundColor p-4 md:p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 border-b border-gray-100 dark:border-gray-800 pb-4">
          <h2 className="text-lg md:text-xl font-semibold dark:text-textColor mb-4 sm:mb-0">
            {t('Your Purchased Licenses')}
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center sm:ml-auto">
            <div className="relative w-full sm:w-auto mb-3 sm:mb-0">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md leading-5 bg-white/50 dark:bg-surfaceColor/50 placeholder-gray-500 focus:outline-none focus:border-primary-300 dark:focus:border-primary-600 text-sm transition-colors sm:w-64"
                placeholder={t('Search purchased licenses...')}
                value={purchasedSearchTerm}
                onChange={(e) => setPurchasedSearchTerm(e.target.value)}
              />
            </div>
            <button
              className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300 transition-colors sm:ml-4"
              onClick={handleRefresh}
              aria-label="Refresh"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <LicenseTiles
          licenses={licenses || []}
          purchasedLicenses={purchasedLicenses}
          isLoading={isPurchasedLoading}
          onEdit={handleEdit}
          onPurchase={handlePurchase}
          onRefresh={handleRefresh}
          mode="purchased"
          searchTerm={purchasedSearchTerm}
          onAssignToLocation={handleAssignToLocation}
        />
      </div>

      {/* Available Licenses Section
      <div className="mt-8 md:mt-12 bg-white dark:bg-backgroundColor p-4 md:p-6 rounded-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 border-b border-gray-100 dark:border-gray-800 pb-4">
          <h2 className="text-lg md:text-xl font-semibold dark:text-textColor mb-4 sm:mb-0">
            {t('Available Licenses')}
          </h2>
          <div className="flex flex-col sm:flex-row items-start sm:items-center sm:ml-auto">
            <div className="relative w-full sm:w-auto mb-3 sm:mb-0">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <FiSearch className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-200 dark:border-gray-700 rounded-md leading-5 bg-white/50 dark:bg-surfaceColor/50 placeholder-gray-500 focus:outline-none focus:border-primary-300 dark:focus:border-primary-600 text-sm transition-colors sm:w-64"
                placeholder={t('Search available licenses...')}
                value={availableSearchTerm}
                onChange={(e) => setAvailableSearchTerm(e.target.value)}
              />
            </div>
            <button 
              className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 hover:text-gray-700 dark:hover:text-gray-300 transition-colors sm:ml-4"
              onClick={handleRefresh}
              aria-label="Refresh"
            >
              <FiRefreshCw className="w-3.5 h-3.5" />
              {t('Refresh')}
            </button>
          </div>
        </div>
        
        <LicenseList
          licenses={licenses || []}
          isLoading={isLoading}
          onEdit={handleEdit}
          onPurchase={handlePurchase}
          onRefresh={handleRefresh}
          searchTerm={availableSearchTerm}
        />
      </div>
 */}
      <AddLicenseModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        teamSlug={slug as string}
        onSuccess={() => {
          mutate();
          setIsAddModalOpen(false);
        }}
      />

      {selectedLicense && (
        <>
          <EditLicenseModal
            isOpen={isEditModalOpen}
            onClose={() => {
              setSelectedLicense(null);
              setIsEditModalOpen(false);
            }}
            license={selectedLicense}
            teamSlug={slug as string}
            onSuccess={() => {
              mutate();
              setIsEditModalOpen(false);
              setSelectedLicense(null);
            }}
          />

          <PurchaseLicenseModal
            isOpen={isPurchaseModalOpen}
            onClose={() => {
              setSelectedLicense(null);
              setIsPurchaseModalOpen(false);
            }}
            license={selectedLicense}
            teamSlug={slug as string}
            onSuccess={() => {
              mutatePurchased();
              setIsPurchaseModalOpen(false);
              setSelectedLicense(null);
            }}
          />
        </>
      )}

      {selectedLicense && selectedPurchasedLicense && (
        <AssignLicenseToLocationModal
          isOpen={isAssignModalOpen}
          onClose={() => {
            setIsAssignModalOpen(false);
            setSelectedLicense(null);
            setSelectedPurchasedLicense(null);
          }}
          license={selectedLicense}
          purchasedLicense={selectedPurchasedLicense}
          teamSlug={slug as string}
          onSuccess={() => {
            mutatePurchased();
            setIsAssignModalOpen(false);
            setSelectedLicense(null);
            setSelectedPurchasedLicense(null);
          }}
        />
      )}
    </div>
  );
};
