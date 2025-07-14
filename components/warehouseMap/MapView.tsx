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

export const ZoneGridPagination: React.FC<{
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  primaryColor?: string;
}> = ({ currentPage, totalPages, onPageChange, primaryColor = '#17355D' }) => {
  if (totalPages <= 1) return null;

  const renderPageNumbers = () => {
    const pages: React.ReactNode[] = [];
    // Always show first page
    pages.push(
      <button
        key="page-1"
        onClick={() => onPageChange(1)}
        style={currentPage === 1 ? { backgroundColor: primaryColor } : undefined}
        className={`relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 ${currentPage === 1 ? 'z-10 text-white' : 'text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
      >
        1
      </button>
    );
    if (totalPages > 1) {
      if (currentPage > 3) {
        pages.push(
          <span key="dots-1" className="relative inline-flex items-center px-2 text-sm font-medium text-gray-700 dark:text-gray-400">...</span>
        );
      }
      for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
        if (i === 1 || i === totalPages) continue;
        pages.push(
          <button
            key={`page-${i}`}
            onClick={() => onPageChange(i)}
            style={currentPage === i ? { backgroundColor: primaryColor } : undefined}
            className={`relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 ${currentPage === i ? 'z-10 text-white' : 'text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            {i}
          </button>
        );
      }
      if (currentPage < totalPages - 2) {
        pages.push(
          <span key="dots-2" className="relative inline-flex items-center px-2 text-sm font-medium text-gray-700 dark:text-gray-400">...</span>
        );
      }
      if (totalPages > 1) {
        pages.push(
          <button
            key={`page-${totalPages}`}
            onClick={() => onPageChange(totalPages)}
            style={currentPage === totalPages ? { backgroundColor: primaryColor } : undefined}
            className={`relative inline-flex items-center justify-center text-sm font-medium w-9 h-9 rounded-full transition-colors duration-150 ${currentPage === totalPages ? 'z-10 text-white' : 'text-gray-900 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            {totalPages}
          </button>
        );
      }
    }
    return pages;
  };

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => onPageChange(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className={`relative inline-flex items-center rounded-l-md px-2 py-2 ${currentPage === 1 ? 'text-gray-300 dark:text-gray-600' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
        aria-label="Previous"
      >
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M12.79 5.23a.75.75 0 01-.02 1.06L8.832 10l3.938 3.71a.75.75 0 11-1.04 1.08l-4.5-4.25a.75.75 0 010-1.08l4.5-4.25a.75.75 0 011.06.02z" clipRule="evenodd" />
        </svg>
      </button>
      {renderPageNumbers()}
      <button
        onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className={`relative inline-flex items-center rounded-r-md px-2 py-2 ${currentPage === totalPages ? 'text-gray-300 dark:text-gray-600' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
        aria-label="Next"
      >
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.168 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  );
};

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
