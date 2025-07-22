import React, { useState } from 'react';
import { VideoCameraIcon } from '@heroicons/react/24/outline';
import { DeviceWithCompliance, ZoneWithDevices } from 'hooks/useZoneDevicesWithCompliance';
import { format } from 'date-fns';
import { ZoneGridPagination } from '../shared/ZoneGridPagination';

interface DeviceDetailsPanelProps {
  zone: ZoneWithDevices | null;
  device?: DeviceWithCompliance | null;
  expandedDeviceId?: string | null;
  onClose: () => void;
}

const DeviceDetailsPanel: React.FC<DeviceDetailsPanelProps> = ({ zone, device, expandedDeviceId: expandedDeviceIdProp, onClose }) => {
  // If a device is selected, show device details page
  if (device) {
    // Use all available compliance alerts if present, otherwise fallback to latestCompliance as a single alert
    const complianceAlerts = Array.isArray((device as any).complianceAlerts)
      ? (device as any).complianceAlerts
      : device.latestCompliance
        ? [device.latestCompliance]
        : [];

    return (
      <div className="inline-flex flex-col bg-white dark:bg-surfaceColor border border-borderColor rounded-lg shadow p-6 overflow-y-auto w-full max-w-md" style={{ maxHeight: '90vh', height: 'auto' }}>
        <div className="flex flex-row justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-headerColor break-words leading-snug mb-1">
            {device.name}
          </h3>
          <button onClick={onClose} className="text-m text-textColor dark:hover:text-gray-200 mb-2">×</button>
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xs text-headerColor font-medium">Status:</span>
            <span className={device.status === 'ONLINE' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>{device.status === 'ONLINE' ? 'Online' : 'Offline'}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-headerColor font-medium">Zone:</span>
            <span className="text-textColor">{device.zone?.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-headerColor font-medium">Location:</span>
            <span className="text-textColor">{device.zone?.location?.name}</span>
          </div>
          {complianceAlerts.length > 0 && (
            <div className="mt-4">
              <div className="flex items-center mb-2">
                <h4 className="text-md font-medium text-headerColor">Compliance Alerts</h4>
              </div>
              <div className="space-y-3">
                {complianceAlerts.map((alert, idx) => (
                  <div key={alert.id || idx} className="p-3 rounded-md border border-borderColor bg-backgroundColor">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-headerColor">Severity</p>
                        <p className="font-medium text-textColor">{alert.severity}</p>
                      </div>
                      <div>
                        <p className="text-xs text-headerColor">Detected</p>
                        <p className="font-medium text-textColor">
                          {format(new Date(alert.timestamp), 'MMM d, yyyy h:mm a')}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // If no zone is selected, show placeholder
  if (!zone) {
    return (
      <div className="inline-flex items-center justify-center text-gray-400 dark:text-gray-500 bg-white dark:bg-surfaceColor border border-borderColor rounded-lg shadow p-6 w-full" style={{ minHeight: 0, height: 'auto' }}>
        <span>Select a zone or device to view details</span>
      </div>
    );
  }

  const allDevices: DeviceWithCompliance[] = Array.isArray(zone.devices) ? zone.devices : [];
  const zoneName = zone.name || 'Zone';

  // State to track which device card is expanded (controlled by prop if provided)
  const [expandedDeviceId, setExpandedDeviceId] = useState<string | null>(expandedDeviceIdProp || null);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');
  // Pagination for device cards in zone details
  const DEVICES_PER_PAGE = 6;
  const [devicePage, setDevicePage] = useState(1); // 1-based
  const totalDevicePages = Math.ceil(allDevices.length / DEVICES_PER_PAGE);
  const paginatedDevices = allDevices.slice((devicePage - 1) * DEVICES_PER_PAGE, devicePage * DEVICES_PER_PAGE);

  React.useEffect(() => {
    setExpandedDeviceId(expandedDeviceIdProp || null);
    setDevicePage(1); // Reset device page on zone/filter change
  }, [expandedDeviceIdProp, zone?.id, filter]);

  const formatTimestamp = (timestamp: string) => {
    return format(new Date(timestamp), 'MMM d, yyyy h:mm a');
  };

  const filteredDevices =
    filter === 'all'
      ? allDevices
      : allDevices.filter((d) =>
          filter === 'online' ? d.status === 'ONLINE' : d.status === 'OFFLINE'
        );

  return (
    <div className="inline-flex flex-col bg-white dark:bg-surfaceColor border border-borderColor rounded-lg shadow p-6 overflow-y-auto w-full max-w-md" style={{ maxHeight: '90vh', height: 'auto' }}>
      {/* Zone header */}
      <div className="flex flex-row justify-between items-start mb-4">
        <div className="flex flex-col flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-headerColor break-words leading-snug mb-1">
            {zoneName}
          </h3>
          {/* Zone stats badges */}
          <div className="flex gap-4 mt-2">
            <span className="px-1.5 py-0 rounded-full text-[9px] font-medium text-white flex items-center h-3.5 min-w-0" style={{ backgroundColor: '#17355D' }}>
              Total: {allDevices.length}
            </span>
            <span className="px-1.5 py-0 rounded-full text-[9px] font-medium text-white flex items-center h-3.5 min-w-0" style={{ backgroundColor: '#009B3D' }}>
              Online: {allDevices.filter(d => d.status === 'ONLINE').length}
            </span>
            <span className="px-1.5 py-0 rounded-full text-[9px] font-medium text-white flex items-center h-3.5 min-w-0" style={{ backgroundColor: '#FF0000' }}>
              Offline: {allDevices.filter(d => d.status === 'OFFLINE').length}
            </span>
          </div>
        </div>
        <div className="flex flex-col items-end ml-2">
          <button onClick={onClose} className="text-m text-textColor dark:hover:text-gray-200 mb-2">
            ×
          </button>
          <select
            className="block w-24 text-xs rounded border border-borderColor bg-backgroundColor hover:bg-hoverColor text-textColor px-2 py-1 focus:outline-none"
            value={filter}
            onChange={e => setFilter(e.target.value as 'all' | 'online' | 'offline')}
          >
            <option value="all">All</option>
            <option value="online">Online</option>
            <option value="offline">Offline</option>
          </select>
        </div>
      </div>
      {/* List of device cards */}
      <div className="space-y-2">
        {paginatedDevices.map((dev) => (
          <div
            key={dev.id}
            className="bg-backgroundColor border border-borderColor rounded-md flex flex-col relative cursor-pointer transition hover:bg-hoverColor"
            onClick={() => {
              // Dispatch a custom event to parent to select this device
              const event = new CustomEvent('select-device', {
                detail: { device: dev, zone },
                bubbles: true,
              });
              window.dispatchEvent(event);
            }}
          >
            <div className="w-full flex items-center justify-center px-4 py-1.5 mb-0">
              <span
                className={
                  `font-medium break-words w-full text-left ` +
                  (dev.status === 'ONLINE'
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400')
                }
                style={{ wordBreak: 'break-word' }}
              >
                {dev.name}
              </span>
            </div>
            <div className="w-full flex flex-col px-4 pb-3 relative" style={{ minHeight: 78, marginTop: '-4px' }}>
              <span
                className="flex items-center justify-center absolute right-4 top-1/2 transform -translate-y-1/2"
                style={{ width: 49, height: 49, borderRadius: '50%', background: dev.status === 'ONLINE' ? '#009B3D' : '#FF0000', minWidth: 49, minHeight: 49 }}
              >
                <VideoCameraIcon className="w-9 h-9 text-white" />
              </span>
              <div className="mb-0 w-full text-left break-words pr-16">
                <span className="text-xs text-headerColor font-medium align-middle" style={{ fontSize: '0.75rem' }}>Status:</span>
                <span className="text-xs text-headerColor font-medium align-middle ml-1" style={{ fontSize: '0.75rem' }}>{dev.status === 'ONLINE' ? 'Online' : 'Offline'}</span>
              </div>
              <div className="mb-0 w-full text-left break-words pr-16">
                <span className="text-xs text-headerColor font-medium align-middle" style={{ fontSize: '0.75rem' }}>Location:</span>
                <span className="text-xs text-headerColor font-medium align-middle ml-1" style={{ fontSize: '0.75rem' }}>{dev.zone.location.name}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      {/* Device pagination for zone details (bottom right) */}
      {totalDevicePages > 1 && (
        <div className="flex justify-end items-center pt-2">
          <ZoneGridPagination
            currentPage={devicePage}
            totalPages={totalDevicePages}
            onPageChange={setDevicePage}
            primaryColor="#17355D"
          />
        </div>
      )}
    </div>
  );
};

export default DeviceDetailsPanel;
