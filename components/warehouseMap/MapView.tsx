import React, { useState, useMemo } from 'react';
import { ComplianceData } from 'hooks/useComplianceData';
import { ZoneWithDevices, DeviceWithCompliance } from 'hooks/useZoneDevicesWithCompliance';
import { DeviceIcon } from './DeviceIcon';
import { LocationSelector } from './LocationSelector';
import Modal from '../shared/Modal';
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
}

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
}) => {
  const [selectedDevice, setSelectedDevice] = useState<DeviceWithCompliance | null>(null);
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);

  const handleDeviceClick = (device: DeviceWithCompliance) => {
    setSelectedDevice(device);
    setIsDeviceModalOpen(true);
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

  return (
    <div className="bg-white dark:bg-surfaceColor rounded-lg overflow-hidden">
      {/* Header with location name and selector - removed the border-b classes */}
      <div className="p-4 flex flex-col">
        <div className="flex justify-between items-center mb-2">
          <h2 className="text-xl font-medium text-gray-900 dark:text-white">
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
        {zones.map((zone) => {
          const stats = getZoneStats(zone.devices);
          
          return (
            <div key={zone.id} className="bg-white dark:bg-surfaceColor rounded-lg p-4">
              {/* Enhanced zone header with black background covering zone name and badges */}
              <div className="pb-0 mb-1">
                <div className="bg-backgroundColor border border-borderColor text-textColor rounded-md p-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium">
                      {zone.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#17355D' }}>
                        {stats.total} devices
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#009B3D' }}>
                        {stats.online} online
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white" style={{ backgroundColor: '#FF0000' }}>
                        {stats.offline} offline
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Devices grid - auto-fit columns to fill width */}
              <div
                className="grid gap-0.5"
                style={{
                  gridTemplateColumns: `repeat(${zone.devices.length}, minmax(0, 1fr))`,
                }}
              >
                {zone.devices.map((device) => (
                  <div className="flex h-16 w-full items-center justify-center" key={device.id}>
                    <DeviceIcon 
                      device={device} 
                      onClick={handleDeviceClick}
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Device Detail Modal */}
      <Modal
        open={isDeviceModalOpen}
        close={() => {
          setIsDeviceModalOpen(false);
          setSelectedDevice(null);
        }}
      >
        <Modal.Header>Device Details</Modal.Header>
        <Modal.Body>
          {selectedDevice && (
            <div className="space-y-4">
              <div className="flex items-center">
                <VideoCameraIcon className={`h-6 w-6 mr-2 ${selectedDevice.hasViolation ? 'text-red-500' : 'text-green-500'}`} />
                <h3 className="text-lg font-medium">{selectedDevice.name}</h3>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-md">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Status</p>
                    <p className="font-medium">{selectedDevice.status}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Zone</p>
                    <p className="font-medium">{selectedDevice.zone.name}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Location</p>
                    <p className="font-medium">{selectedDevice.zone.location.name}</p>
                  </div>
                </div>
              </div>
              
              {selectedDevice.hasViolation && selectedDevice.latestCompliance && (
                <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                  <div className="flex items-center mb-2">
                    <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mr-2" />
                    <h4 className="text-md font-medium text-red-500">Compliance Violation</h4>
                  </div>
                  
                  <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Severity</p>
                        <p className="font-medium">{selectedDevice.latestCompliance.severity}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Detected</p>
                        <p className="font-medium flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          {formatTimestamp(selectedDevice.latestCompliance.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </Modal.Body>
        <Modal.Footer>
          <button
            type="button"
            onClick={() => {
              setIsDeviceModalOpen(false);
              setSelectedDevice(null);
            }}
            className="inline-flex justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-500"
          >
            Close
          </button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};
