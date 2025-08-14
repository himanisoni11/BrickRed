import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { MapView } from './MapView';
import { useTenantAccess } from 'utils/tenantAccess';
import { WithLoadingAndError } from '../shared';
import { useZoneDevicesWithCompliance, DeviceWithCompliance, ZoneWithDevices } from 'hooks/useZoneDevicesWithCompliance';
import useLocations from 'hooks/useLocationHooks';
import DeviceDetailsPanel from './DeviceDetailsPanel';

export const LocationLayout: React.FC = () => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<ZoneWithDevices | null>(null);
  const [selectedLocationName, setSelectedLocationName] = useState<string>("");
  const [selectedDevice, setSelectedDevice] = useState<DeviceWithCompliance | null>(null);
  const [expandedDeviceId, setExpandedDeviceId] = useState<string | null>(null);
  const { tenantType } = useTenantAccess();
  const { locations } = useLocations(teamSlug);
  
  // Get location layout name based on tenant type
  const getLocationLayoutName = (): string => {
    if (tenantType === 'PPE') return 'Facility';
    return 'Storage';
  };
  
  // Update selected location name when location changes
  useEffect(() => {
    if (selectedLocation && locations) {
      const location = locations.find(loc => loc.id === selectedLocation);
      setSelectedLocationName(location?.name || "");
    } else {
      setSelectedLocationName("");
    }
  }, [selectedLocation, locations]);
  
  // Fetch devices with compliance data based on selected location and zone
  const { zones, isLoading, error, refetch } = useZoneDevicesWithCompliance(
    teamSlug, 
    selectedLocation, 
    null // Do not filter by selectedZone; always show all zones
  );
  
  // Handle location selection change
  const handleLocationChange = (locationId: string | null) => {
    setSelectedLocation(locationId);
    // Reset zone selection when location changes
    setSelectedZone(null);
  };
  
  // Handle zone selection change
  const handleZoneClick = (zone: ZoneWithDevices) => {
    setSelectedZone(zone);
    setExpandedDeviceId(null);
    setSelectedDevice(null); // Always reset device when a zone is clicked
  };
  
  // Handle device selection change
  const handleDeviceClick = (zone: ZoneWithDevices, device: DeviceWithCompliance) => {
    setSelectedZone(zone);
    setExpandedDeviceId(device.id);
    setSelectedDevice(device);
  };
  
  useEffect(() => {
    // Listen for custom device selection events from DeviceDetailsPanel
    const handleSelectDevice = (e: Event) => {
      const customEvent = e as CustomEvent<{ device: DeviceWithCompliance; zone: ZoneWithDevices }>;
      if (customEvent.detail && customEvent.detail.device && customEvent.detail.zone) {
        handleDeviceClick(customEvent.detail.zone, customEvent.detail.device);
      }
    };
    window.addEventListener('select-device', handleSelectDevice);
    return () => window.removeEventListener('select-device', handleSelectDevice);
  }, [zones]);
  
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      <div className="sm:flex sm:items-center mb-6">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-light leading-6 text-gray-900 dark:text-white">
            {getLocationLayoutName()} Layout
          </h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            Interactive map showing devices across different zones
          </p>
        </div>
      </div>
      
      {/* Main content with map on left (2/3) and device details on right (1/3) */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Map View (66% width on large screens) */}
        <div className="lg:w-2/3">
          <div className="bg-surfaceColor border border-borderColor rounded-lg shadow">
            <WithLoadingAndError isLoading={isLoading} error={error}>
              <MapView
                selectedZone={selectedZone ? selectedZone.id : null}
                complianceData={undefined}
                isLoading={isLoading}
                zones={zones}
                error={error}
                teamSlug={teamSlug}
                selectedLocation={selectedLocation}
                onLocationChange={handleLocationChange}
                selectedLocationName={selectedLocationName}
                onZoneClick={handleZoneClick}
                onDeviceClick={handleDeviceClick}
              />
            </WithLoadingAndError>
          </div>
        </div>
        
        {/* Device Details Panel (33% width on large screens) */}
        <div className="lg:w-1/3">
          <DeviceDetailsPanel
            zone={selectedDevice ? null : selectedZone}
            device={selectedDevice}
            expandedDeviceId={expandedDeviceId}
            onClose={() => {
              setSelectedZone(null);
              setExpandedDeviceId(null);
              setSelectedDevice(null);
            }}
          />
        </div>
      </div>
    </div>
  );
};

export default LocationLayout;
