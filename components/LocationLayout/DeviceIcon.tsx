import React from 'react';
import { DeviceStatus } from '@prisma/client';
// Change to outline icon instead of solid
import { VideoCameraIcon } from '@heroicons/react/24/outline';
import { ExclamationCircleIcon } from '@heroicons/react/24/solid';
import { DeviceWithCompliance } from 'hooks/useZoneDevicesWithCompliance';

interface DeviceIconProps {
  device: DeviceWithCompliance;
  onClick?: (device: DeviceWithCompliance) => void;
}

export const DeviceIcon: React.FC<DeviceIconProps> = ({ device, onClick }) => {
  // Always return white for icon color
  const getIconColor = () => {
    return 'text-white'; // Always white text regardless of status
  };

  // Get the background color based on status only
  const getBackgroundColor = () => {
    // Status-based background colors
    switch (device.status) {
      case 'ONLINE':
        return '#009B3D'; // Same green as badge
      case 'OFFLINE':
        return '#FF0000'; // Same red as badge
      case 'MAINTENANCE':
        return '#FFAA00'; // Yellow for maintenance
      case 'ERROR':
        return '#FF8C00'; // Orange for error
      default:
        return '#808080'; // Gray for unknown status
    }
  };

  // Get the severity indicator if there's a violation
  const getSeverityIndicator = () => {
    if (!device.hasViolation) return null;
    
    const severity = device.latestCompliance?.severity || 'NOT_SET';
    
    let severityClass = '';
    switch (severity) {
      case 'LOW':
        severityClass = 'bg-yellow-500';
        break;
      case 'MEDIUM':
        severityClass = 'bg-orange-500';
        break;
      case 'HIGH':
        severityClass = 'bg-red-500';
        break;
      case 'CRITICAL':
        severityClass = 'bg-purple-500';
        break;
      default:
        severityClass = 'bg-gray-500';
    }
    
    return (
      <div className="absolute -top-1 -right-1">
        <ExclamationCircleIcon className={`h-4 w-4 ${severityClass} text-white rounded-full`} />
      </div>
    );
  };

  return (
    <div 
      className="inline-flex items-center justify-center p-1 border border-gray-200 dark:border-gray-700 rounded-md cursor-pointer hover:opacity-80 relative w-16 h-16"
      style={{ backgroundColor: getBackgroundColor() }}
      onClick={() => onClick && onClick(device)}
      title={`${device.name} (${device.status.toLowerCase()})`}
    >
      <div className="relative">
        <VideoCameraIcon className={`h-12 w-12 ${getIconColor()}`} />
        {getSeverityIndicator()}
      </div>
    </div>
  );
};

export default DeviceIcon;
