import React, { useState, useMemo } from 'react';
import { ComplianceData } from 'hooks/useComplianceData';
import { ZoneWithDevices, DeviceWithCompliance } from 'hooks/useZoneDevicesWithCompliance';
import { DeviceIcon } from './DeviceIcon';
import { LocationSelector } from './LocationSelector';
import { format } from 'date-fns';
import { 
  ClockIcon, 
  VideoCameraIcon,
  ExclamationTriangleIcon,
} from '@heroicons/react/24/outline';
import { Loading } from '../shared';
import { ZoneGridPagination } from '../shared/ZoneGridPagination';

interface MapViewProps {
  selectedZone: string | null;
  complianceData: ComplianceData | undefined;
  isLoading: boolean;
  zones: ZoneWithDevices[];
  error: string | null;
  teamSlug: string;
  selectedLocation: string | null;
  onLocationChange: (locationId: string | null) => void;
  selectedLocationName: string;
  onZoneClick?: (zone: ZoneWithDevices) => void;
  onDeviceClick?: (zone: ZoneWithDevices, device: DeviceWithCompliance) => void;
}

// Reuse ZoneGridPagination for device pagination in zone details
const DeviceGridPagination = ZoneGridPagination;

export const MapView: React.FC<MapViewProps> = ({
  selectedZone,
  complianceData,
  isLoading,
  zones,
  error,
  teamSlug,
  selectedLocation,
  onLocationChange,
  selectedLocationName,
  onZoneClick,
  onDeviceClick,
}) => {
  const handleZoneClick = (zone: ZoneWithDevices) => {
    if (onZoneClick) onZoneClick(zone);
  };
  const handleDeviceClick = (zone: ZoneWithDevices, device: DeviceWithCompliance) => {
    if (onDeviceClick) onDeviceClick(zone, device);
  };

  if (isLoading) {
    return (
      <Loading/>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <p className="text-red-500 dark:text-red-400">Error: {error}</p>
      </div>  
    );
  }

  if (zones.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-gray-100 dark:bg-gray-700 rounded-lg">
        <p className="text-gray-500 dark:text-gray-300">No devices found in the selected zone(s)</p>
      </div>
    );
  }

  const formatTimestamp = (timestamp: string) => {
    return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
  };

  // Calculate zone device statistics
  const getZoneStats = (devices: DeviceWithCompliance[]) => {
    const total = devices.length;
    const online = devices.filter(d => d.status === 'ONLINE').length;
    const offline = devices.filter(d => d.status === 'OFFLINE').length;
    const violations = devices.filter(d => d.hasViolation).length;
    
    return { total, online, offline, violations };
  };

  // Calculate overall location statistics
  const getLocationStats = () => {
    const allDevices = zones.flatMap(zone => zone.devices);
    const total = allDevices.length;
    const online = allDevices.filter(d => d.status === 'ONLINE').length;
    const offline = allDevices.filter(d => d.status === 'OFFLINE').length;
    const violations = allDevices.filter(d => d.hasViolation).length;
    
    return { total, online, offline, violations };
  };

  const locationStats = getLocationStats();

  // Pagination for zones (only if more than 16)
  const [zonePage, setZonePage] = useState(1); // 1-based
  const ZONES_PER_PAGE = 16;
  const totalZonePages = Math.ceil(zones.length / ZONES_PER_PAGE);
  const paginatedZones = zones.slice((zonePage - 1) * ZONES_PER_PAGE, zonePage * ZONES_PER_PAGE);

  // Device pagination state (per zone)
  const [devicePages, setDevicePages] = useState<{ [zoneId: string]: number }>({});
  const DEVICES_PER_PAGE = 10;

  return (
    <div className="bg-surfaceColor rounded-lg overflow-hidden">
      {/* Header with location name and selector - removed the border-b classes */}
      <div className="p-4 flex flex-col">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-medium text-headerColor">
            {selectedLocationName || "All Locations"}
          </h2>
          {/* Increased width from w-64 to w-96 */}
          <div className="w-96">
            <LocationSelector 
              selectedLocation={selectedLocation}
              onLocationChange={onLocationChange}
              teamSlug={teamSlug}
            />
          </div>
        </div>
        
        {/* Location statistics badges */}
        <div className="flex gap-2 mt-1">
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#17355D' }}>
            {locationStats.total} devices 
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#009B3D' }}>
            {locationStats.online} online
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#FF0000' }}>
            {locationStats.offline} offline
          </span>
        </div>
      </div>

      {/* Zone grid - updated to 2 columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-2 p-2" style={{ rowGap: '16px' }}>
        {paginatedZones.map((zone) => {
          const stats = getZoneStats(zone.devices);
          const devicePage = devicePages[zone.id] || 1;
          const totalDevicePages = Math.ceil(zone.devices.length / DEVICES_PER_PAGE);
          const paginatedDevices = zone.devices.slice((devicePage - 1) * DEVICES_PER_PAGE, devicePage * DEVICES_PER_PAGE);
          return (
            <div key={zone.id} className="bg-surfaceColor rounded-lg p-1">
              <div className="pb-0 mb-1">
                <button
                  className="w-full hover:bg-hoverColor bg-backgroundColor border border-borderColor text-textColor rounded-md px-3 py-2 flex items-center justify-between focus:outline-none min-h-0 h-10"
                  style={{ minHeight: 0, height: '2.25rem' }}
                  onClick={() => handleZoneClick(zone)}
                  type="button"
                >
                  <span className="text-lg font-medium truncate text-left flex-1">
                    {zone.name}
                  </span>
                  <div className="flex items-center gap-0.5 flex-shrink-0 justify-end">
                    <span className="px-1.5 py-0 rounded-full text-[9px] font-medium text-white flex items-center h-3.5 min-w-0" style={{ backgroundColor: '#17355D' }}>
                      Total: {stats.total}
                    </span>
                    <span className="px-1.5 py-0 rounded-full text-[9px] font-medium text-white flex items-center h-3.5 min-w-0" style={{ backgroundColor: '#009B3D' }}>
                      Online: {stats.online}
                    </span>
                    <span className="px-1.5 py-0 rounded-full text-[9px] font-medium text-white flex items-center h-3.5 min-w-0" style={{ backgroundColor: '#FF0000' }}>
                      Offline: {stats.offline}
                    </span>
                  </div>
                </button>
              </div>
              
              {/* Devices grid - auto-fit columns to fill width */}
              <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
                {paginatedDevices.map((device, idx) => (
                  <div
                    key={device.id}
                    className="flex items-center justify-center"
                    style={{
                      width: `calc((100% - 4 * 0.5rem) / 5)`, // 5 per row, 0.5rem gap between
                      aspectRatio: '1 / 1',
                      minWidth: 0,
                    }}
                  >
                    <DeviceIcon
                      device={device}
                      onClick={() => handleDeviceClick(zone, device)}
                    />
                  </div>
                ))}
              </div>
              {/* Device pagination for this zone (bottom right of tile) */}
              {totalDevicePages > 1 && (
                <div className="flex justify-end items-center p-2">
                  <DeviceGridPagination
                    currentPage={devicePage}
                    totalPages={totalDevicePages}
                    onPageChange={page => setDevicePages(p => ({ ...p, [zone.id]: page }))}
                    primaryColor="#17355D"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* Custom pagination for zones (bottom right) */}
      {totalZonePages > 1 && (
        <div className="flex justify-end items-center p-4">
          <ZoneGridPagination
            currentPage={zonePage}
            totalPages={totalZonePages}
            onPageChange={setZonePage}
            primaryColor="#17355D"
          />
        </div>
      )}
    </div>
  );
};
