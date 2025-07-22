import {
  useLocationDetails,
  useLocationUsers,
  useLocationUserManagement,
  UserWithUserLocations,
} from 'hooks/useLocationHooks';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { Error, Loading, WithLoadingAndError } from '@/components/shared';
import AssignUserModal from '@/components/locations/AssignUserModal';
import Switch from '@/components/shared/Switch';
import ManageOrBuyLicenses from '@/components/licenses/ManageOrBuyLicenses';
import { usePurchasedLicense } from 'hooks/usePurchasedLicenseHooks';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { useTenantAccess } from 'utils/tenantAccess';
import ZoneViewSection from '@/components/zones/ZoneViewSection';
import { Zone } from 'services/zoneService';
import Link from 'next/link';

// New view components
import Header from '@/components/locations/view/Header';
import AnimalInformation from '@/components/locations/view/AnimalInformation';
import VendorsSection from '@/components/locations/view/VendorsSection';
import LicenseSection from '@/components/locations/view/LicenseSection';
import UserViewSection from '@/components/users/UserViewSection';

const LocationSettings = () => {
  const router = useRouter();

  // Fix: router.query can be string | string[] | undefined
  const { slug: teamSlugRaw, id: locationIdRaw } = router.query;
  const teamSlug = typeof teamSlugRaw === 'string' ? teamSlugRaw : '';
  const locationId = typeof locationIdRaw === 'string' ? locationIdRaw : '';

  const [assignedUsers, setAssignedUsers] = useState<UserWithUserLocations[]>(
    []
  );
  const [zones, setZones] = useState<Zone[]>([]);

<<<<<<< HEAD
=======
  // State for active livestock filtering
  const [activeLivestockIds, setActiveLivestockIds] = useState<string[]>([]);

  // Get tenant type access information
>>>>>>> dc4a536d1def895e4f60434b85f38025c187d329
  const { tenantType, isLoading: isTenantLoading } = useTenantAccess();
  const isFarmTenant = tenantType === 'Farm';
  const isPPETenant = tenantType === 'PPE';

  const getLocationTypeName = () => {
    if (isPPETenant) return 'Facility';
    if (isFarmTenant) return 'Farm';
    return 'Location';
  };

  const { isLoading, isError, locationDetails } = useLocationDetails(
    teamSlug,
    locationId
  );

  useEffect(() => {
    if (locationDetails && locationDetails.Zone) {
      const locationZones: Zone[] = (locationDetails.Zone || []).map((zone) => ({
        ...zone,
        createdAt:
          typeof zone.createdAt === 'object' && zone.createdAt !== null
            ? new Date(zone.createdAt as any).toISOString()
            : (zone.createdAt as string),
        updatedAt:
          typeof zone.updatedAt === 'object' && zone.updatedAt !== null
            ? new Date(zone.updatedAt as any).toISOString()
            : (zone.updatedAt as string),
      }));
      setZones(locationZones);
    }
  }, [locationDetails]);

  const { locationUsers } = useLocationUsers(
    teamSlug,
    locationId
  );

  const {
    isPurchasedLicenseLoading,
    isPurchasedLicenseError,
    purchasedLicenses,
  } = usePurchasedLicense(teamSlug);

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState(false);

  const handleOpenUserModal = () => setIsUserModalOpen(true);
  const handleOpenLicenseModal = () => setIsLicenseModalOpen(true);
  const handleCloseLicenseModal = () => setIsLicenseModalOpen(false);

  const fetchLocationUsers = async () => {
    const response = await fetch(
      `/api/teams/${teamSlug}/locations/${locationId}/users`,
      {
        headers: {
          'Content-Type': 'application/json',
          // Add any other necessary headers
        },
      }
    );
    const data = await response.json();
    setAssignedUsers(data);
  };

  const handleCloseUserModal = () => {
    fetchLocationUsers();
    setIsUserModalOpen(false);
  };

  const { toggleUserStatus, isProcessing: isUpdatingUserStatus } =
    useLocationUserManagement(teamSlug, locationId);

  const assignUser = async (userId: string, isChecked: boolean) => {
    await toggleUserStatus(userId, isChecked);
    setAssignedUsers((prev) => {
      if (isChecked && locationUsers) {
        const userToAdd = locationUsers.find((user) => user.id === userId);
        if (userToAdd && !prev.some((u) => u.id === userId)) {
          return [...prev, userToAdd];
        }
      } else {
        return prev.filter((user) => user.id !== userId);
      }
      return prev;
    });
  };

  const handleNavigateToZone = (zone: Zone) => {
    router.push(`/teams/${teamSlug}/zones/${zone.id}/view`);
  };

  const handleViewZoneDevices = (zoneId: string) => {
    const zone = zones.find((z) => z.id === zoneId);
    if (zone && zone.devices && zone.devices.length > 0) {
      router.push({
        pathname: `/teams/${teamSlug}/live-monitoring`,
        query: { device: zone.devices[0].id },
      });
    } else {
      router.push(`/teams/${teamSlug}/zones/${zoneId}/view`);
    }
  };

  if (isLoading || isUpdatingUserStatus || isTenantLoading) {
    return <Loading />;
  }

  if (isError) {
    return <Error message={isError.message} />;
  }

  if (!locationDetails || !locationUsers) {
    return <Error message={'Location Not Found'} />;
  }

  const animals = locationDetails.Animal || [];
  const activeAnimal = animals.reduce(
    (total, animal) => total + animal.activeAnimal,
    0
  );
  const inactiveAnimal = animals.reduce(
    (total, animal) => total + animal.inactiveAnimal,
    0
  );
  const totalAnimals = activeAnimal + inactiveAnimal;

  return (
    /* eslint-disable i18next/no-literal-string */
    <WithLoadingAndError isLoading={isLoading} error={isError}>
      <div className="py-5 lg:px-8">
        <div className="flex flex-col gap-4">
          {/* Header */}
          <Header
            name={locationDetails.name}
            locationType={getLocationTypeName()}
            onEdit={() =>
              router.push(`/teams/${teamSlug}/locations/${locationId}/edit`)
            }
          />

          {/* Location Information */}
          <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
            <h2 className="font-semibold text-xl">{getLocationTypeName()} Information</h2>
            <div className="flex flex-1 gap-2">
              <div className="flex flex-col flex-1">
                <p>{getLocationTypeName()} Name</p>
                <p className="text-[#464A53] text-xl font-[600]">
                  {locationDetails.name}
                </p>
              </div>
              <div className="flex flex-col flex-1">
                <p>Address</p>
                <p className="text-[#464A53] text-xl font-[600]">
                  {locationDetails.addressL1}, {locationDetails.addressL2}
                  <br /> {locationDetails.city}, {locationDetails.state} <br />
                  {locationDetails.zip}
                </p>
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
            <h2 className="font-semibold text-xl">Contact Information</h2>
            <div className="flex flex-1 gap-2">
              <div className="flex-1">
                <p>Phone Number</p>
                <p className="text-[#464A53] text-xl font-[600]">
                  {locationDetails.phone}
                </p>
              </div>
              <div className="flex-1">
                <p>Email</p>
                <p className="text-[#464A53] text-xl font-[600]">
                  {locationDetails.email}
                </p>
              </div>
            </div>
          </div>

          {/* Animal Information - only for FARM tenant type */}
          {isFarmTenant && (
            <AnimalInformation
              animals={animals}
              totalAnimals={totalAnimals}
              activeAnimal={activeAnimal}
              inactiveAnimal={inactiveAnimal}
            />
          )}

          {/* Vendors Section */}
          {Array.isArray(locationDetails.locationVendors) &&
            locationDetails.locationVendors.length > 0 && (
              <VendorsSection
                vendors={locationDetails.locationVendors.map((vendor) => ({
                  ...vendor,
                  createdAt:
                    typeof vendor.createdAt === 'object' && vendor.createdAt !== null
                      ? (vendor.createdAt as Date).toISOString()
                      : vendor.createdAt,
                }))}
                teamSlug={teamSlug}
                onEdit={(vendorId: string) =>
                  router.push(`/teams/${teamSlug}/vendors/${vendorId}/edit`)
                }
              />
            )}

          {/* Zones Section */}
          {zones.length > 0 && (
            <ZoneViewSection
              zones={zones}
              onAddZone={() => {}}
              onEditZone={() => {}}
              onZoneClick={handleNavigateToZone}
              onViewDevices={handleViewZoneDevices}
              locationId={locationId}
              teamSlug={teamSlug}
            />
          )}

          {/* Users Section */}
          <UserViewSection
            users={locationUsers}
            assignUser={assignUser}
            onAction={handleOpenUserModal}
            actionLabel="Assign User"
            emptyText="There is no assigned user yet."
          />

          {/* License Section */}
          <LicenseSection
            isLoading={isPurchasedLicenseLoading}
            isError={isPurchasedLicenseError}
            licenses={
              (purchasedLicenses || []).map((pl) => ({
                License: {
                  name: pl.License?.name ?? '',
                  price: pl.License?.price ?? 0,
                  description: pl.License?.description ?? '',
                },
                createdAt: pl.purchasedAt
                  ? typeof pl.purchasedAt === 'string'
                    ? pl.purchasedAt
                    : new Date(pl.purchasedAt).toISOString()
                  : '',
              }))
            }
            onOpen={handleOpenLicenseModal}
          />
        </div>
        <AssignUserModal
          setAssignedUsers={setAssignedUsers}
          isOpen={isUserModalOpen}
          onClose={handleCloseUserModal}
          teamSlug={teamSlug}
          locationName={locationDetails.name}
          locationId={locationId}
        />
        <ManageOrBuyLicenses
          isOpen={isLicenseModalOpen}
          onClose={handleCloseLicenseModal}
          purchasedLicenses={purchasedLicenses}
        />
      </div>
    </WithLoadingAndError>
    /* eslint-enable i18next/no-literal-string */
  );
};

export async function getServerSideProps({
  locale,
}: GetServerSidePropsContext) {
  return {
    props: {
      ...(locale ? await serverSideTranslations(locale, ['common']) : {}),
    },
  };
}

export default LocationSettings;