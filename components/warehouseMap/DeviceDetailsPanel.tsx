import React, { useState } from 'react';
import { ExclamationTriangleIcon, ClockIcon, VideoCameraIcon } from '@heroicons/react/24/outline';
import { DeviceWithCompliance, ZoneWithDevices } from 'hooks/useZoneDevicesWithCompliance';
import { format } from 'date-fns';

interface DeviceDetailsPanelProps {
  zone: ZoneWithDevices | null;
  expandedDeviceId?: string | null;
  onClose: () => void;
}

const DeviceDetailsPanel: React.FC<DeviceDetailsPanelProps> = ({ zone, expandedDeviceId: expandedDeviceIdProp, onClose }) => {
  // If no zone is selected, show placeholder
  if (!zone) {
    return (
      <div className="h-full flex items-center justify-center text-gray-400 dark:text-gray-500">
        <span>Select a zone or device to view details</span>
      </div>
    );
  }

  const allDevices: DeviceWithCompliance[] = Array.isArray(zone.devices) ? zone.devices : [];
  const zoneName = zone.name || 'Zone';

  // State to track which device card is expanded (controlled by prop if provided)
  const [expandedDeviceId, setExpandedDeviceId] = useState<string | null>(expandedDeviceIdProp || null);
  const [filter, setFilter] = useState<'all' | 'online' | 'offline'>('all');

  React.useEffect(() => {
    setExpandedDeviceId(expandedDeviceIdProp || null);
  }, [expandedDeviceIdProp, zone?.id]);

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
    <div className="h-full flex flex-col bg-white dark:bg-surfaceColor rounded-lg shadow p-6 overflow-y-auto">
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
            className="block w-24 text-xs rounded border border-borderColor bg-surfaceColor text-textColor px-2 py-1 focus:outline-none"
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
        {filteredDevices.map((dev) => (
          <div key={dev.id} className="bg-surfaceColor border border-borderColor rounded-md flex flex-col relative">
            <div className="w-full flex items-center justify-center px-4 py-1.5 mb-0">
              <span
                className={
                  `font-medium break-words w-full text-center ` +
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
              {dev.hasViolation && dev.latestCompliance && (
                <div className="border-t border-borderColor pt-2 mt-2">
                  <div className="flex items-center mb-2">
                    <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mr-2" />
                    <h4 className="text-md font-medium text-red-500">Compliance Violation</h4>
                  </div>
                  <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-md">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-headerColor">Severity</p>
                        <p className="font-medium text-textColor">{dev.latestCompliance.severity}</p>
                      </div>
                      <div>
                        <p className="text-xs text-headerColor">Detected</p>
                        <p className="font-medium text-textColor flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          {formatTimestamp(dev.latestCompliance.timestamp)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DeviceDetailsPanel;
