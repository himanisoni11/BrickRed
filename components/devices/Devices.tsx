import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import Link from 'next/link';
import { Table } from '../shared/table/Table';
import { TableBodyType } from '../shared/table/TableBody';
import { useCamerasFiltered, useAllLocationZones } from '../teamDashboard/liveMonitoring/hooks';
import { FiFilter, FiChevronDown } from 'react-icons/fi';
import { WithLoadingAndError } from '../shared';
import { DeviceStatus } from '@prisma/client';
import ZoneGridPagination from '../shared/ZoneGridPagination';
import { EyeIcon, PencilIcon } from '@heroicons/react/24/outline';
import { MdDeleteOutline } from 'react-icons/md';
import DeleteModal from '../shared/DeleteModal';
import useCanAccess from 'hooks/useCanAccess';
import { useTenantAccess } from 'utils/tenantAccess';
import { toast } from '@/lib/toast';
import { mutate } from 'swr';
import { Zone } from 'services/zoneService';

const Devices: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const [locationFilter, setLocationFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [showFilterDropdown, setShowFilterDropdown] = useState<boolean>(false);
  const [isFilteringData, setIsFilteringData] = useState(false);
  
  // Delete modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<any>(null);
  const [anchorRect, setAnchorRect] = useState<DOMRect | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  
  const itemsPerPage = 10;
  const router = useRouter();
  const { slug, location: locationParam, zone: zoneParam } = router.query;
  const dropdownRef = useRef<HTMLDivElement>(null);

  const { canAccess } = useCanAccess();
  const { hasAccess: hasTenantAccess } = useTenantAccess('devices');
  
  // Check both role-based access and tenant feature access
  const isAccessible = canAccess('location', ['delete']) && hasTenantAccess;

  // Use the existing hook to fetch locations and zones
  const {
    allZones,
    locationsWithZones,
    isLoading: zonesLoading,
    error: zonesError
  } = useAllLocationZones(slug as string | undefined);

  // Apply location and zone filters from URL query parameters
  useEffect(() => {
    if (allZones?.length && (locationParam || zoneParam)) {
      // Find the location name if we have a location ID
      if (locationParam) {
        const locationObj = locationsWithZones?.find(loc => loc.locationId === locationParam);
        if (locationObj?.locationName) {
          setLocationFilter(locationObj.locationName);
        }
      }
      
      // Find the zone name if we have a zone ID
      if (zoneParam) {
        const zoneObj = allZones?.find(zone => zone.id === zoneParam);
        if (zoneObj?.name) {
          setZoneFilter(zoneObj.name);
        }
      }
    }
  }, [allZones, locationsWithZones, locationParam, zoneParam]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setShowFilterDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Use the useCamerasFiltered hook to fetch cameras/devices with pagination
  const { 
    data: deviceData, 
    error: camerasError, 
    isLoading: camerasLoading,
    mutate: mutateDevices // Get the mutate function from the hook
  } = useCamerasFiltered(
    slug as string | undefined,
    allZones || [],
    locationFilter,
    zoneFilter,
    currentPage,
    itemsPerPage
  );

  // Get display text for the filter button
  const getFilterDisplayText = () => {
    if (locationFilter === 'All' && zoneFilter === 'All') {
      return 'All Devices';
    } else if (zoneFilter === 'All') {
      return `All in ${locationFilter}`;
    } else {
      return `${zoneFilter} ${locationFilter !== 'All' ? `(${locationFilter})` : ''}`;
    }
  };

  // Handle filter changes
  const handleFilterChange = (location: string, zone: string) => {
    setIsFilteringData(true);
    setLocationFilter(location);
    setZoneFilter(zone);
    setCurrentPage(1);
    
    // Update URL query parameters
    const query: any = { slug };
    
    // Find location ID if needed
    if (location !== 'All') {
      const locationObj = locationsWithZones?.find(loc => loc.locationName === location);
      if (locationObj?.locationId) {
        query.location = locationObj.locationId;
      }
    }
    
    // Find zone ID if needed
    if (zone !== 'All') {
      const zoneObj = allZones?.find(z => z.name === zone && 
        (location === 'All' || z.locationId === query.location));
      if (zoneObj?.id) {
        query.zone = zoneObj.id;
      }
    }
    
    // Update URL without reloading page
    router.push(
      {
        pathname: router.pathname,
        query
      },
      undefined,
      { shallow: true }
    ).then(() => {
      // Reset filtering flag after URL is updated and data should be loaded
      setTimeout(() => setIsFilteringData(false), 100);
    });
  };

  // Handle delete device
  const handleDeleteDevice = async (deviceId: string, evtOrRect?: React.MouseEvent) => {
    // Fix: handle both array and paginated response structures
    const deviceArray = Array.isArray(deviceData) ? deviceData : deviceData?.data || [];
    const device = deviceArray.find(d => d.id === deviceId);
    if (!device) return;

    setDeviceToDelete(device);
    
    // Handle anchor rect for popover positioning
    if (evtOrRect) {
      const el = evtOrRect.currentTarget as HTMLElement;
      const rect = el ? el.getBoundingClientRect() : null;
      setAnchorRect(rect);
    } else {
      setAnchorRect(null);
    }
    
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!deviceToDelete) return;

    try {
      setIsDeleting(true);
      // Fix the API endpoint - use zoneId directly from the device data
      const response = await fetch(
        `/api/teams/${slug}/locations/${deviceToDelete.zone?.locationId || deviceToDelete.locationId}/zones/${deviceToDelete.zone?.id || deviceToDelete.zoneId}/devices/${deviceToDelete.id}`,
        {
          method: 'DELETE',
        }
      );

      if (response.ok) {
        toast.success('Device deleted successfully');
        setShowDeleteModal(false);
        setDeviceToDelete(null);
        setAnchorRect(null);
        
        // Use the specific mutate function from the hook to refetch devices
        if (mutateDevices) {
          await mutateDevices();
        }
        
        // Also invalidate any related cache keys
        mutate(key => 
          typeof key === 'string' && (
            key.includes(`/api/teams/${slug}/devices`) ||
            key.includes(`/api/teams/${slug}/locations`) ||
            key.includes('cameras') ||
            key.includes('devices')
          )
        );
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error?.message || 'Failed to delete device');
      }
    } catch (error) {
      console.error('Error deleting device:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to delete device');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleCancelDelete = () => {
    setShowDeleteModal(false);
    setDeviceToDelete(null);
    setAnchorRect(null);
  };

  // Map camera/device data to the format expected by the Table component
  const formatDevicesForTable = (): TableBodyType[] => {
    // Fix: handle both array and paginated response structures
    const deviceArray = Array.isArray(deviceData) ? deviceData : deviceData?.data || [];
    
    if (!deviceArray || deviceArray.length === 0) return [];

    return deviceArray.map((device) => {
      // Extract location name from nested zone structure
      const locationName = device.zone?.location?.name || 
                          (typeof device.location === 'string' ? device.location : device.location?.name) || 
                          'N/A';
      
      return {
        id: device.id,
        cells: [
          { wrap: false, text: device.name },
          { wrap: false, text: typeof device.zone === 'string' ? device.zone : device.zone?.name || 'N/A' },
          { wrap: false, text: locationName },
          { wrap: false, text: device.ipAddress || 'N/A' },
          {
            wrap: false,
            badge: {
              text: device.status.toUpperCase(),
              color: device.status === DeviceStatus.ONLINE ? 'success' : 'error'
            }
          },
          {
            wrap: false,
            actions: [
              {
                text: 'View Device',
                icon: <EyeIcon className="h-4 w-4" />,
                onClick: () => router.push({
                  pathname: `/teams/${slug}/live-monitoring`,
                  query: { device: device.id }
                })
              },
              {
                text: 'Edit Device',
                icon: <PencilIcon className="h-4 w-4" />,
                onClick: () => router.push({
                  pathname: `/teams/[slug]/devices/[id]/edit`,
                  query: { slug, id: device.id }
                })
              },
              {
                text: 'Delete Device',
                icon: <MdDeleteOutline className="text-lg" />,
                destructive: true,
                onClick: (event?: React.MouseEvent) => handleDeleteDevice(device.id, event),
              }
            ]
          }
        ]
      };
    });
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Ensure locationsWithZones is always an array
  const safeLocationsWithZones = Array.isArray(locationsWithZones) ? locationsWithZones : [];

  // Remove Filter column from table columns
  const tableColumns = ['Name', 'Zone', 'Location', 'IP Address', 'Status', 'Actions'];
  
  const tableHeading = (
    <div className="flex w-full items-center justify-between">
      <h2 className="text-md font-normal">All Devices</h2>
    </div>
  );

  const tableDropDown = (
    <div className="flex items-center space-x-4">
        <div className="relative" ref={dropdownRef}>
          <button
            className="flex items-center justify-between text-sm text-textColor border border-borderColor rounded-lg px-4 py-2 bg-backgroundColor hover:bg-hoverColor shadow-sm"
            onClick={() => setShowFilterDropdown(!showFilterDropdown)}
          >
            <div className="flex items-center">
              <FiFilter className="h-4 w-4 mr-2 text-gray-500" />
              <span>{getFilterDisplayText()}</span>
            </div>
            <FiChevronDown
              className={`ml-2 h-4 w-4 text-textColor transform transition-transform duration-150 ${showFilterDropdown ? 'rotate-180' : ''}`}
            />
          </button>

          {showFilterDropdown && (
            <div className="fixed right-9 lg:right-12 mt-2 w-64 rounded-lg shadow-lg bg-white dark:bg-surfaceColor border border-borderColor">
              <div className="max-h-96 overflow-y-auto py-1">
                {/* All Devices option */}
                <button
                  onClick={() => {
                    handleFilterChange('All', 'All');
                    setShowFilterDropdown(false);
                  }}
                  className={`block w-full text-left px-4 py-2.5 text-sm ${
                    locationFilter === 'All' && zoneFilter === 'All'
                      ? 'bg-gray-100 dark:bg-gray-700 text-primary font-medium'
                      : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                  }`}
                >
                  All Devices
                </button>

                {safeLocationsWithZones.length > 0 && (
                  <div className="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>
                )}

                {/* Location and Zone options */}
                {safeLocationsWithZones.map((location) => (
                  <div key={location.locationId || 'unknown'}>
                    {/* Location header - shows all devices in this location */}
                    <button
                      onClick={() => {
                        handleFilterChange(location.locationName || 'Unknown', 'All');
                        setShowFilterDropdown(false);
                      }}
                      className={`block w-full text-left px-4 py-2 text-sm font-medium ${
                        locationFilter === location.locationName &&
                        zoneFilter === 'All'
                          ? 'bg-gray-100 dark:bg-gray-700 text-primary'
                          : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      {location.locationName || 'Unknown Location'}
                    </button>

                    {/* Zone options within this location - only show if zones exist */}
                    {Array.isArray(location.zones) &&
                      location.zones.length > 0 && (
                        <div className="pl-4">
                          {location.zones.map((zone) => (
                            <button
                              key={zone.id || 'unknown'}
                              onClick={() => {
                                handleFilterChange(
                                  location.locationName || 'Unknown',
                                  zone.name || 'Unknown'
                                );
                                setShowFilterDropdown(false);
                              }}
                              className={`block w-full text-left px-4 py-2 text-sm ${
                                locationFilter === location.locationName &&
                                zoneFilter === zone.name
                                  ? 'bg-gray-100 dark:bg-gray-700 text-primary'
                                  : 'text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700'
                              }`}
                            >
                              {zone.name || 'Unknown Zone'}
                            </button>
                          ))}
                        </div>
                      )}

                    {/* Add separator between locations unless it's the last one */}
                    {location !==
                      safeLocationsWithZones[
                        safeLocationsWithZones.length - 1
                      ] && (
                      <div className="h-px bg-gray-200 dark:bg-gray-700 my-1"></div>
                    )}
                  </div>
                ))}

                {/* Show message if no locations or zones are available */}
                {safeLocationsWithZones.length === 0 && (
                  <div className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                    No locations found
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
  )

  // Fix: handle both array and paginated response structures
  const deviceArray = Array.isArray(deviceData) ? deviceData : deviceData?.data || [];
  const totalPages = Array.isArray(deviceData) ? 1 : deviceData?.meta?.totalPages || 1;
  const devices = deviceArray;

  // Ensure we have both access permissions and devices exist
  const shouldShowDeleteAction = isAccessible && devices.length > 0;

  return (
    <WithLoadingAndError
      isLoading={zonesLoading || camerasLoading}
      error={zonesError || camerasError}
    >
      <div className="space-y-3 h-full flex flex-col py-5 lg:px-8">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold">Devices</h1>
          <Link href={`/teams/${slug}/devices/new`} passHref>
            <ButtonFromTheme>Add Device</ButtonFromTheme>
          </Link>
        </div>

        {devices.length === 0 ? (
          <div className="bg-surfaceColor p-8 rounded-lg shadow-sm text-center border border-borderColor">
            <h2 className="text-xl font-medium mb-4">No devices found</h2>
            <p className="text-textColor mb-6">
              Start by adding your first device to monitor your equipment.
            </p>
            <Link href={`/teams/${slug}/devices/new`} passHref>
              <ButtonFromTheme>Add Your First Device</ButtonFromTheme>
            </Link>
          </div>
        ) : (
          <>
            <Table
              heading={tableHeading}
              cols={tableColumns}
              body={formatDevicesForTable()}
              showDropdown={false}
              customDropdown={tableDropDown}
              actionConditions={{
                'Delete Device': shouldShowDeleteAction
              }}
            />
            
            {totalPages > 1 && (
              <div className="flex justify-end w-full mt-4">
                <ZoneGridPagination
                  currentPage={currentPage}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                  primaryColor="#17355D"
                />
              </div>
            )}
          </>
        )}
      </div>

      {/* Delete Modal */}
      <DeleteModal
        isOpen={showDeleteModal}
        onClose={handleCancelDelete}
        onConfirm={handleConfirmDelete}
        title="Delete Device"
        description={`Are you sure you want to delete "${deviceToDelete?.name}"? This action cannot be undone and will permanently remove the device and all its data.`}
        resourceName={deviceToDelete?.name || ''}
        isDeleting={isDeleting}
        confirmText="Delete Device"
        allowTypedConfirmation={false}
        variant="popover"
        anchorRect={anchorRect}
        offset={12}
        backdrop="transparent"
      />
    </WithLoadingAndError>
  );
};

export default Devices;
