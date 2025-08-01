import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { WithLoadingAndError } from '@/components/shared';
import { IoIosArrowBack } from 'react-icons/io';
import { ImPencil } from 'react-icons/im';
import { MdDeleteOutline } from 'react-icons/md';
import { BsCameraVideo } from 'react-icons/bs';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { DeviceStatus } from '@prisma/client';
import DeviceModal from '@/components/devices/DeviceModal';
import { useZoneDetails } from '@/components/teamDashboard/liveMonitoring/hooks';
import { DeviceData } from 'hooks/useZoneDevice';
import PasturesTable from 'components/pasture/PasturesTable';
import DeviceTable from 'components/devices/DeviceTable';

const ZoneView = () => {
  const router = useRouter();
  const { slug, id: zoneId } = router.query;

  // Use the custom hook instead of manual fetching
  const {
    zoneDetails: zone,
    isLoading,
    error,
  } = useZoneDetails(slug as string, zoneId as string);

  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [selectedDevice, setSelectedDevice] = useState<DeviceData | null>(null);
  // Add state for delete confirmation
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  // Add pagination state for pastures
  const [pasturePage, setPasturePage] = useState(1);
  const recordsPerPage = 10;
  const [devicePage, setDevicePage] = useState(1);
  const deviceRecordsPerPage = 10;

  const handleDeleteClick = () => {
    setShowDeleteConfirm(true);
  };

  const handleCancelDelete = () => {
    setShowDeleteConfirm(false);
  };

  const handleDeleteZone = async () => {
    if (!zone || !slug) {
      return;
    }

    try {
      const response = await fetch(
        `/api/teams/${slug}/locations/${zone.locationId}/zones/${zone.id}`,
        {
          method: 'DELETE',
        }
      );

      if (response.ok) {
        setShowDeleteConfirm(false);
        router.push(`/teams/${slug}/zones`);
      } else {
        throw new Error('Failed to delete zone');
      }
    } catch (error) {
      console.error('Error deleting zone:', error);
      setShowDeleteConfirm(false);
    }
  };

  const getDeviceStatusClass = (status: DeviceStatus) => {
    switch (status) {
      case 'ONLINE':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'OFFLINE':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'MAINTENANCE':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'ERROR':
        return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const handleEditDevice = (device: DeviceData) => {
   
    setSelectedDevice(device);
    setIsDeviceModalOpen(true);
  };

  const handleCloseDeviceModal = () => {
    setIsDeviceModalOpen(false);
    setSelectedDevice(null);
  };

  const handleAddDevice = (zoneId: string, device: DeviceData) => {
    if (zone) {
      // Preserve all original data, just ensure required fields are present
      const completeDevice: DeviceData = {
        ...device,
        // Only set defaults for missing fields
        serialNumber: device.serialNumber ?? '',
        model: device.model ?? '',
        manufacturer: device.manufacturer ?? '',
        ipAddress: device.ipAddress ?? '',
        macAddress: device.macAddress ?? '',
        firmwareVersion: device.firmwareVersion ?? '',
        config: {
          ...(device.config || {}),
        },
        ppeItems: device.ppeItems ?? [],
      };

      const updatedDevices =
        zone.devices?.map((d) => (d.id === completeDevice.id ? completeDevice : d)) || [];

      if (!zone.devices?.some((d) => d.id === completeDevice.id)) {
        updatedDevices.push(completeDevice);
      }

      zone.devices = updatedDevices;
    }
  };

  return (
    <WithLoadingAndError isLoading={isLoading} error={error}>
      <div className="py-5 lg:px-8 px-4">
        <div className="flex flex-col gap-4">
          <header className="flex justify-between mb-2">
            <div className="flex items-start">
              <button
                onClick={() => router.back()}
                className="text-3xl mt-1 text-[#5E6C84]"
              >
                <IoIosArrowBack />
              </button>
              <div className="ml-2">
                <h1 className="text-4xl font-semibold font-montserrat">
                  {zone?.name}
                </h1>
                <p className="text-[#5E6C84]">Zone Details</p>
              </div>
            </div>
            <div className="flex flex-col md:flex-row space-y-2 md:space-y-0 md:space-x-3">
              <ButtonFromTheme
                outline={true}
                className="border border-solid rounded-md my-2.5 md:my-0 px-6 hover:text-white"
                onClick={handleDeleteClick}
              >
                Delete
              </ButtonFromTheme>
              <ButtonFromTheme
                className="border border-solid text-white rounded-md my-2.5 md:my-0 px-6 hover:text-white"
                onClick={() =>
                  router.push(`/teams/${slug}/zones/${zoneId}/edit`)
                }
              >
                Edit
              </ButtonFromTheme>
            </div>
          </header>

          {/* Custom Delete Confirmation Modal */}
          {showDeleteConfirm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-lg p-6 max-w-md w-full shadow-xl">
                <h3 className="text-lg font-semibold mb-2">Delete Zone</h3>
                <div className="mb-6">
                  <p className="text-sm leading-6 text-gray-600 dark:text-gray-300">
                    Are you sure you want to delete this zone? This action cannot be undone.
                  </p>
                </div>
                <div className="flex justify-end space-x-3">
                  <button 
                    type="button" 
                    onClick={handleCancelDelete} 
                    className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  <button 
                    type="button" 
                    onClick={handleDeleteZone} 
                    className="px-4 py-2 bg-red-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-red-700"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
            <h2 className="font-semibold text-xl">Zone Information</h2>
            <div className="flex flex-col md:flex-row flex-1 gap-2">
              <div className="flex flex-col flex-1">
                <p>Zone Name</p>
                <p className="text-[#464A53] text-xl font-[600] dark:text-textColor">
                  {zone?.name}
                </p>
              </div>
              <div className="flex flex-col flex-1">
                <p>Description</p>
                <p className="text-[#464A53] text-xl font-[600] dark:text-textColor">
                  {zone?.description || 'No description provided'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
            <h2 className="font-semibold text-xl">Location Information</h2>
            <div className="flex flex-col md:flex-row flex-1 gap-2">
              <div className="flex flex-col flex-1">
                <p>Location Name</p>
                <p className="text-[#464A53] text-xl font-[600] dark:text-textColor">
                  {zone?.location?.name || 'N/A'}
                </p>
              </div>
              <div className="flex flex-col flex-1">
                <p>Address</p>
                <p className="text-[#464A53] text-xl font-[600] dark:text-textColor">
                  {zone?.location ? (
                    <>
                      {zone.location.addressL1},{' '}
                      {zone.location.addressL2 &&
                        `${zone.location.addressL2}, `}
                      {zone.location.city}, {zone.location.state}{' '}
                      {zone.location.zip}
                    </>
                  ) : (
                    'N/A'
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Devices Tile */}
          <div className="bg-surfaceColor border-borderColor border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
            <div className="flex justify-between border-b border-borderColor pb-3 items-center">
              <h2 className="font-semibold text-xl">Devices</h2>
              <ButtonFromTheme
                outline={true}
                className="py-2 px-10 border rounded-md hover:text-white"
                onClick={() =>
                  router.push(
                    `/teams/${slug}/devices?location=${zone?.locationId}&zone=${zone?.id}`
                  )
                }
              >
                Manage Devices
              </ButtonFromTheme>
            </div>
            <DeviceTable
              devices={zone?.devices || []}
              onEditDevice={() => {}} // Implement if needed
              onDeleteDevice={() => {}} // Implement if needed
              onViewDevice={(device) => {
                router.push({
                  pathname: `/teams/${slug}/live-monitoring`,
                  query: { device: device.id },
                });
              }}
              totalRecords={zone?.devices?.length || 0}
              currentPage={devicePage}
              recordsPerPage={deviceRecordsPerPage}
              onPageChange={setDevicePage}
            />
          </div>

          {/* Pastures Tile */}
          <div className="bg-white dark:bg-backgroundColor dark:border-borderColor dark:border rounded-[20px] flex flex-col px-8 py-4 gap-4 pb-10">
            <div className="flex justify-between border-b border-borderColor pb-3 items-center">
              <h2 className="font-semibold text-xl">Pastures</h2>
              {/* Optionally add a button to manage/add pastures */}
            </div>
            <PasturesTable
              pastures={
                (zone?.pastures || []).map((pasture) => ({
                  ...pasture,
                  zoneName: zone?.name ?? '',
                  acreage: pasture.sizeAcres ?? undefined,
                  currentCapacity: pasture.currentCapacity ?? undefined,
                  maxCapacity: pasture.maxCapacity ?? undefined,
                  notes: pasture.notes ?? undefined,
                  sizeAcres: pasture.sizeAcres === null ? undefined : pasture.sizeAcres,
                }))
              }
              onEditPasture={() => {}} // Implement if needed
              onDeletePasture={() => {}} // Implement if needed
              totalRecords={zone?.pastures?.length || 0}
              currentPage={pasturePage}
              recordsPerPage={recordsPerPage}
              onPageChange={setPasturePage}
              zoneId={zone?.id}
            />
          </div>

          {zone && (
            <DeviceModal
              isOpen={isDeviceModalOpen}
              onClose={handleCloseDeviceModal}
              zone={zone}
              teamSlug={slug as string}
              locationId={zone.locationId}
              onAddDevice={handleAddDevice}
              initialDevice={selectedDevice}
            />
          )}
        </div>
      </div>
    </WithLoadingAndError>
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

export default ZoneView;