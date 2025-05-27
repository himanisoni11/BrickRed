import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { MapView } from './MapView';
import { useTenantAccess } from 'utils/tenantAccess';
import { WithLoadingAndError } from '../shared';
import { useZoneDevicesWithCompliance } from 'hooks/useZoneDevicesWithCompliance';
import useLocations from 'hooks/useLocationHooks';
import RecentDetections from '../teamDashboard/ppe/RecentDetections';

export const WarehouseMapComponent: React.FC = () => {
  const router = useRouter();
  const teamSlug = router.query.slug as string;
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedZone, setSelectedZone] = useState<string | null>(null);
  const [selectedLocationName, setSelectedLocationName] = useState<string>("");
  const { tenantType } = useTenantAccess();
  const { locations } = useLocations(teamSlug);
  
  // Get warehouse name based on tenant type
  const getWarehouseName = (): string => {
    if (tenantType === 'PPE') return 'Warehouse';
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
    selectedZone
  );
  
  // Handle location selection change
  const handleLocationChange = (locationId: string | null) => {
    setSelectedLocation(locationId);
    // Reset zone selection when location changes
    setSelectedZone(null);
  };
  
  // Handle zone selection change
  const handleZoneChange = (zoneId: string | null) => {
    setSelectedZone(zoneId);
  };
  
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-8">
      <div className="sm:flex sm:items-center mb-6">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-light leading-6 text-gray-900 dark:text-white">
            {getWarehouseName()} Map
          </h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-300">
            Interactive map showing devices across different zones
          </p>
        </div>
      </div>
      
      {/* Main content with map on left (3/4) and recent detections on right (1/4) */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Map View (75% width on large screens) */}
        <div className="lg:w-3/4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <WithLoadingAndError isLoading={isLoading} error={error}>
              <MapView 
                selectedZone={selectedZone}
                complianceData={undefined}
                isLoading={isLoading}
                zones={zones}
                error={error}
                teamSlug={teamSlug}
                selectedLocation={selectedLocation}
                onLocationChange={handleLocationChange}
                selectedLocationName={selectedLocationName}
              />
            </WithLoadingAndError>
          </div>
        </div>
        
        {/* Recent Detections (25% width on large screens) */}
        <div className="lg:w-1/4">
          <RecentDetections />
        </div>
      </div>
    </div>
  );
};

export default WarehouseMapComponent;
