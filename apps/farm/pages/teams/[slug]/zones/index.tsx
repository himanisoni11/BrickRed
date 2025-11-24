import { useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { useRouter } from 'next/router';
import { WithLoadingAndError } from '@/components/shared';
import { useCanAccess } from '@saas-monorepo/core';
import ButtonFromTheme from '@/components/shared/ButtonFromTheme';
import { ImPencil } from 'react-icons/im';
import { MdDeleteOutline } from 'react-icons/md';
import { BsDeviceSsd, BsCameraVideo } from 'react-icons/bs';
import { useLocations } from '@saas-monorepo/core';
import { useZones } from '@saas-monorepo/core';
import { useAllLocationZones } from '@/components/teamDashboard/liveMonitoring/hooks';
import LocationSelect from '@/components/zones/ZonesFilter';
import Link from 'next/link';
import { useTenantAccess } from '@/utils/tenantAccess';
import { usePastures } from '@saas-monorepo/core';
import ZoneViewSection from '@/components/zones/ZonesTable';
import { GetServerSidePropsContext } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import type { NextPageWithLayout } from '@saas-monorepo/core';
import DeleteModal from '@/components/shared/DeleteModal';
import { Zone } from '@/services/zoneService';

// Define Zone type similar to the one in zoneService
// interface Zone {
//   id: string;
//   name: string;
//   description?: string | null;
//   locationId: string;
//   createdAt: string;
//   updatedAt: string;
//   devices?: any[];
//   locationName?: string;
// }

const AllZones: NextPageWithLayout = () => {
  const router = useRouter();
  const { slug } = router.query;
  const { t } = useTranslation('common');

  const {
    locations,
    isLoading: isLocationsLoading,
    isError: isLocationsError,
  } = useLocations(slug as string);
  const {
    allZones: zones,
    isLoading: isZonesLoading,
    error: zonesError,
  } = useAllLocationZones(slug as string);
  const { tenantType, isLoading: isTenantLoading } = useTenantAccess();
  const isFarmTenant = tenantType === 'Farm';
  const isPPETenant = tenantType === 'PPE';

  // Function to get location type name based on tenant
  const getLocationTypeName = () => {
    if (isPPETenant) return 'Facility';
    if (isFarmTenant) return 'Farm';
    return 'Location';
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLocationId, setSelectedLocationId] = useState<string>('');
  const [locationFilter, setLocationFilter] = useState<string>('');
  const [isDeleting, setIsDeleting] = useState(false);
  // Simplified deletion modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [zoneToDelete, setZoneToDelete] = useState<Zone | null>(null);
  // Anchor for tooltip-like popover
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);

  // Local zones state to avoid full page reload and enable animated refresh
  const [zonesState, setZonesState] = useState<Zone[]>([]);

  const { canAccess } = useCanAccess();
  const isAccessible = canAccess('location', ['update']);

  // Add: Get all pastures for the team
  const { pastures: allPastures = [] } = usePastures(slug as string);

  useEffect(() => {
    if (locations && locations.length > 0 && !selectedLocationId) {
      setSelectedLocationId(locations[0].id);
    }
  }, [locations, selectedLocationId]);

  useEffect(() => {
    // Sync local state whenever hook data changes (initial load / server updates)
    setZonesState(zones || []);
  }, [zones]);

  const handleAddZone = () => {
    // Navigate to the new zone page
    router.push(`/teams/${slug}/zones/new`);
  };

  const handleEditZone = (zone: Zone) => {
    // Navigate to the edit zone page
    router.push(`/teams/${slug}/zones/${zone.id}/edit`);
  };

  // Accept optional event or DOMRect from the delete button to anchor the popover
  const handleDeleteZone = async (zone: Zone, evtOrRect?: MouseEvent | React.MouseEvent | DOMRect | null) => {
    setZoneToDelete(zone);
    // Derive the rect if a mouse event is provided
    if (evtOrRect && !(evtOrRect as any).toJSON && 'target' in (evtOrRect as any)) {
      const el = (evtOrRect as React.MouseEvent).currentTarget as HTMLElement | null;
      const rect = el ? el.getBoundingClientRect() : null;
      setAnchorRect(rect);
    } else if (evtOrRect instanceof DOMRect) {
      setAnchorRect(evtOrRect);
    } else {
      setAnchorRect(null);
    }
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!zoneToDelete) return;

    try {
      setIsDeleting(true);
      const response = await fetch(
        `/api/teams/${slug}/locations/${zoneToDelete.locationId}/zones/${zoneToDelete.id}`,
        {
          method: 'DELETE',
        }
      );

      if (response.ok) {
        console.log('Zone deleted successfully');

        // Update local list instead of full reload
        setZonesState((prev) => prev.filter((z) => z.id !== zoneToDelete.id));

        setShowDeleteModal(false);
        setZoneToDelete(null);
        setAnchorRect(null);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to delete zone');
      }
    } catch (error) {
      console.error('Error deleting zone:', error);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setZoneToDelete(null);
    setAnchorRect(null);
  };

  const navigateToDevices = (zone: Zone) => {
    router.push(
      `/teams/${slug}/devices?location=${zone.locationId}&zone=${zone.id}`
    );
  };

  const navigateToLiveMonitoring = (zone: Zone) => {
    if (zone.devices && zone.devices.length > 0) {
      // Navigate to first device in the zone
      router.push({
        pathname: `/teams/${slug}/live-monitoring`,
        query: { device: zone.devices[0].id },
      });
    } else {
      // If no devices, just show an alert
      alert('This zone has no devices to view');
    }
  };

  const filteredZones = zonesState.filter((zone) => {
    const matchesSearch =
      zone.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (zone.description &&
        zone.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (zone.locationName &&
        zone.locationName.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesLocation =
      !locationFilter || zone.locationId === locationFilter;

    return matchesSearch && matchesLocation;
  });

  const groupedZones =
    locations?.reduce(
      (acc, location) => {
        acc[location.id] = filteredZones.filter(
          (zone) => zone.locationId === location.id
        );
        return acc;
      },
      {} as Record<string, Zone[]>
    ) || {};

  const customLocationDropdown = (
    <div className="relative w-full sm:w-48">
      <select
        className="bg-backgroundColor hover:bg-hoverColor border border-borderColor rounded-lg w-full opacity-100 block appearance-none px-4 py-2 pr-8 leading-tight focus:outline-none focus:shadow-none"
        value={locationFilter || ''}
        onChange={(e) => setLocationFilter(e.target.value)}
      >
        <option value="">All {getLocationTypeName()}</option>
        {locations?.map((location) => (
          <option key={location.id} value={location.id}>
            {location.name} ({groupedZones[location.id]?.length || 0})
          </option>
        ))}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-textColor">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="h-4"
        >
          <path
            fillRule="evenodd"
            d="M12.53 16.28a.75.75 0 0 1-1.06 0l-7.5-7.5a.75.75 0 0 1 1.06-1.06L12 14.69l6.97-6.97a.75.75 0 1 1 1.06 1.06l-7.5 7.5Z"
            clipRule="evenodd"
          />
        </svg>
      </div>
    </div>
  );

  // Example condition - you can modify this based on your requirements
  const shouldShowDeleteAction = isAccessible && filteredZones && filteredZones.length > 0;

  return (
    <WithLoadingAndError
      isLoading={isLocationsLoading || isZonesLoading || isTenantLoading}
      error={zonesError || isLocationsError}
    >
      <ZoneViewSection
        zones={filteredZones}
        locations={locations || []}
        allPastures={allPastures}
        isAccessible={isAccessible}
        searchTerm={searchTerm}
        locationFilter={locationFilter}
        groupedZones={groupedZones}
        getLocationTypeName={getLocationTypeName}
        customLocationDropdown={customLocationDropdown}
        teamSlug={slug as string}
        tenantType={tenantType} // Pass tenant type
        showDeleteAction={shouldShowDeleteAction}
        onAddZone={handleAddZone}
        onEditZone={handleEditZone}
        onDeleteZone={handleDeleteZone}
        onNavigateToDevices={navigateToDevices}
        onNavigateToLiveMonitoring={navigateToLiveMonitoring}
        setSearchTerm={setSearchTerm}
        setLocationFilter={setLocationFilter}
      />

      {/* Reusable Delete Modal */}
      <DeleteModal
        isOpen={showDeleteModal}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Zone"
        description={`Are you sure you want to delete "${zoneToDelete?.name}"? This action cannot be undone and will permanently remove all associated data.`}
        resourceName={zoneToDelete?.name || ''}
        isDeleting={isDeleting}
        confirmText="Delete Zone"
        allowTypedConfirmation={false}
        variant="popover"
        anchorRect={anchorRect}
        offset={12}
        backdrop="transparent"
      />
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

export default AllZones;

