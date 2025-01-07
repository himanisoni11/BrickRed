import { Error, Loading } from '@/components/shared';
import { TeamTab } from '@/components/team';
import env from '@/lib/env';
import useTeam from 'hooks/useTeam';
import { GetServerSidePropsContext } from 'next';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useState } from 'react';
import BuyingLicenseModal from '@/components/licenses/Modal';
import { CheckBadgeIcon } from '@heroicons/react/24/outline';
import AssignUser from '@/components/licenses/AssignUser';
import { getLicensesByTeamId } from '@/../models/license';

const mockLicenses = [
  { id: 1, type: 'Basic', price: 10, features: ['Feature 1', 'Feature 2'] },
  {
    id: 2,
    type: 'Pro',
    price: 20,
    features: ['Feature 1', 'Feature 2', 'Feature 3'],
  },
  {
    id: 3,
    type: 'Enterprise',
    price: 30,
    features: ['Feature 1', 'Feature 2', 'Feature 3', 'Feature 4'],
  },
];

const TeamLicenses = ({ teamFeatures, initialLicenses }) => {
  const { t } = useTranslation('common');
  const { isLoading, isError, team } = useTeam();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState(null);
  const [activeTab, setActiveTab] = useState('bought');
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [boughtLicenses, setBoughtLicenses] = useState(initialLicenses);

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return <Error message={isError.message} />;
  }

  if (!team) {
    return <Error message={t('team-not-found')} />;
  }

  const openModal = (license) => {
    setSelectedLicense(license);
    setIsModalOpen(true);
  };
  const closeModal = () => setIsModalOpen(false);

  const assignLicenseDialog = (license) => {
    setSelectedLicense(license);
    setIsAssignModalOpen(true);
  };

  const assignLicenseToUser = async (license, userId) => {
    try {
      const response = await fetch('/api/assign-license', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId, licenseId: license.id }),
      });

      if (!response.ok) {
        throw Error({ message: 'Failed to assign license' });
      }

      const updatedLicenses = boughtLicenses.map((l) => {
        if (l.id === license.id) {
          return { ...l, assigned: l.assigned + 1 };
        }
        return l;
      });
      setBoughtLicenses(updatedLicenses);
    } catch (error) {
      console.error('Failed to assign license:', error);
    }
  };

  const handlePurchase = (license, quantity) => {
    const existingLicense = boughtLicenses.find((l) => l.type === license.type);
    if (existingLicense) {
      existingLicense.quantity += quantity;
    } else {
      setBoughtLicenses([
        ...boughtLicenses,
        { ...license, quantity, assigned: 0 },
      ]);
    }
    setIsModalOpen(false);
  };

  const handleAssign = (memberId) => {
    if (!selectedLicense) return;
    assignLicenseToUser(selectedLicense, memberId);
  };

  const handleSaveChanges = () => {
    // Handle save changes logic here
    setIsAssignModalOpen(false);
  };

  const closeAssignModal = () => {
    setIsAssignModalOpen(false);
  };

  return (
    /* eslint-disable i18next/no-literal-string */
    <>
      <TeamTab activeTab="licenses" team={team} teamFeatures={teamFeatures} />
      <div className="tabs mb-4">
        <button
          className={`tab ${activeTab === 'bought' ? 'tab-active' : ''} px-4 py-2 border-b-2 ${activeTab === 'bought' ? 'border-blue-500 text-blue-500' : 'border-transparent text-gray-500'}`}
          onClick={() => setActiveTab('bought')}
        >
          {t('existing-licenses')}
        </button>
        <button
          className={`tab ${activeTab === 'buy' ? 'tab-active' : ''} px-4 py-2 border-b-2 ${activeTab === 'buy' ? 'border-blue-500 text-blue-500' : 'border-transparent text-gray-500'}`}
          onClick={() => setActiveTab('buy')}
        >
          {t('buy-more-licenses')}
        </button>
      </div>
      {activeTab === 'bought' && (
        <div className="bought-licenses">
          {boughtLicenses.length > 0 ? (
            <ul>
              {boughtLicenses.map((license) => (
                <li
                  key={license.id}
                  className="p-4 border rounded mb-2 flex items-center justify-between"
                >
                  <div className="flex items-center">
                    <span className="mr-4">{license.type}</span>
                    <div className="w-32 bg-gray-200 rounded-full h-2.5 mr-4">
                      <div
                        className="bg-blue-500 h-2.5 rounded-full"
                        style={{
                          width: `${(license.assigned / license.quantity) * 100}%`,
                        }}
                      ></div>
                    </div>
                    <span className="mr-4">{`${license.assigned}/${license.quantity}`}</span>
                  </div>
                  <div className="flex items-center">
                    <button
                      onClick={() => assignLicenseDialog(license)}
                      className="btn btn-secondary mr-2"
                    >
                      {t('assign-license')}
                    </button>
                    <button
                      onClick={() => setActiveTab('buy')}
                      className="btn btn-primary"
                    >
                      {t('buy-more-licenses')}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t('no-bought-licenses')}</p>
          )}
        </div>
      )}
      {activeTab === 'buy' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {mockLicenses.map((license) => {
            const boughtLicense = boughtLicenses.find(
              (l) => l.type === license.type
            );
            return (
              <div
                key={license.id}
                className="relative p-4 border rounded h-full flex flex-col justify-between items-center text-center"
              >
                <div>
                  <h3 className="text-lg font-bold mb-2">{license.type}</h3>
                  <p>
                    {t('price')}: ${license.price}
                  </p>
                  <ul className="mt-2 mb-4">
                    {license.features?.map((feature, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-center"
                      >
                        <CheckBadgeIcon className="text-green-500 mr-2 h-5 w-5" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  {boughtLicense && (
                    <p className="mt-2 text-sm text-gray-500">
                      {t('bought-licenses')}: {boughtLicense.quantity}
                    </p>
                  )}
                </div>
                <button
                  onClick={() => openModal(license)}
                  className="btn btn-primary text-white w-full mt-4"
                >
                  {t('buy-license')}
                </button>
              </div>
            );
          })}
        </div>
      )}
      {isModalOpen && (
        <BuyingLicenseModal
          isOpen={isModalOpen}
          onClose={closeModal}
          license={selectedLicense}
          onPurchase={handlePurchase}
        />
      )}
      {isAssignModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white p-6 rounded shadow-lg w-1/2 h-1/2 overflow-auto">
            <AssignUser team={team} onAssign={handleAssign} />
            <div className="mt-6 flex justify-end space-x-4">
              <button onClick={closeAssignModal} className="btn btn-secondary">
                {t('close')}
              </button>
              <button onClick={handleSaveChanges} className="btn btn-primary">
                {t('save-changes')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
/* eslint-enable i18next/no-literal-string */
export async function getServerSideProps({
  locale,
  params,
}: GetServerSidePropsContext) {
  const licenses =
    params?.slug && typeof params.slug === 'string'
      ? await getLicensesByTeamId(params.slug)
      : [];

  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
      teamFeatures: env.teamFeatures,
      initialLicenses: licenses,
    },
  };
}

export default TeamLicenses;
