import { useRouter } from 'next/router';
import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { LicenseList } from './LicenseList';
import { AddLicenseModal } from './AddLicenseModal';
import { EditLicenseModal } from './EditLicenseModal';
import { useLicenses } from 'hooks/useLicenses';
import { License } from 'types/license';
import ButtonFromTheme from '../shared/ButtonFromTheme';

export const Licenses = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const { slug } = router.query;
  
  const { licenses, isLoading, mutate } = useLicenses(slug as string);
  
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const handleEdit = (license: License) => {
    setSelectedLicense(license);
    setIsEditModalOpen(true);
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
          {t('Add Licenses')}
        </ButtonFromTheme>
      </div>
      
      <LicenseList
        licenses={licenses || []} 
        isLoading={isLoading} 
        onEdit={handleEdit} 
        onRefresh={() => mutate()}
      />
      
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
      )}
    </div>
  );
};
