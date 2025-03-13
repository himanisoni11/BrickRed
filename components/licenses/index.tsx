import { useRouter } from 'next/router';
import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { LicenseList } from './LicenseList';
import { AddLicenseModal } from './AddLicenseModal';
import { EditLicenseModal } from './EditLicenseModal';
import { PurchaseLicenseModal } from './PurchaseLicenseModal';
import { useLicenses } from 'hooks/useLicenses';
import { usePurchasedLicenses } from 'hooks/usePurchasedLicenses';
import { License } from 'types/license';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import { LicenseTiles } from './LicenseTiles';

export const Licenses = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { slug } = router.query;
  
  const { licenses, isLoading, mutate } = useLicenses(slug as string);
  const { purchasedLicenses, isLoading: isPurchasedLoading, mutate: mutatePurchased } = usePurchasedLicenses(slug as string);
  
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isPurchaseModalOpen, setIsPurchaseModalOpen] = useState(false);
  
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

  return (
    <div className="container mx-auto py-10 px-4 bg-white dark:bg-backgroundColor transition-colors">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-textColor">
          {t('Licenses')}
        </h1>
        <ButtonFromTheme 
          className="btn btn-primary"
          onClick={() => setIsAddModalOpen(true)}
        >
          {t('Add License')}
        </ButtonFromTheme>
      </div>

      {/* Purchased Licenses */}
      <div className="mb-10">
        <h2 className="text-xl font-semibold mb-4 dark:text-textColor">{t('Your Purchased Licenses')}</h2>
        <LicenseTiles
          licenses={licenses || []}
          purchasedLicenses={purchasedLicenses}
          isLoading={isPurchasedLoading}
          onEdit={handleEdit}
          onPurchase={handlePurchase}
          onRefresh={handleRefresh}
          mode="purchased"
        />
      </div>

      {/* Available Licenses */}
      <div className="mt-12">
        <h2 className="text-xl font-semibold mb-4 dark:text-textColor">{t('Available Licenses')}</h2>
        <LicenseList
          licenses={licenses || []} 
          isLoading={isLoading} 
          onEdit={handleEdit}
          onPurchase={handlePurchase} 
          onRefresh={handleRefresh}
        />
      </div>
      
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
    </div>
  );
};
