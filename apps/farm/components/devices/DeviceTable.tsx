import React from 'react';
import { Table } from '@saas-monorepo/ui';
import { ZoneGridPagination } from '@saas-monorepo/ui';
import { ImPencil } from 'react-icons/im';
import { MdDeleteOutline } from 'react-icons/md';
import { BsCameraVideo } from 'react-icons/bs';

interface Device {
  id: string;
  name: string;
  deviceType?: string;
  status?: string;
  ipAddress?: string;
  model?: string;
}

interface DeviceTableProps {
  devices: Device[];
  onEditDevice?: (id: string) => void;
  onDeleteDevice?: (id: string, event?: React.MouseEvent) => void; // Updated to accept event
  onViewDevice?: (device: Device) => void;
  totalRecords: number;
  currentPage: number;
  recordsPerPage: number;
  onPageChange: (page: number) => void;
  showDeleteAction?: boolean; // New prop to control delete button visibility
  isAccessible?: boolean; // New prop for access control
}

const DeviceTable: React.FC<DeviceTableProps> = ({
  devices,
  onEditDevice,
  onDeleteDevice,
  onViewDevice,
  totalRecords,
  currentPage,
  recordsPerPage,
  onPageChange,
  showDeleteAction = true,
  isAccessible = true,
}) => {
  const cols = [
    'Device Name',
    'Type',
    'Status',
    'IP Address',
    'Model',
    'Actions',
  ];

  const totalPages = Math.ceil(totalRecords / recordsPerPage);

  // Add debug logging
  console.log('DeviceTable props:', {
    showDeleteAction,
    isAccessible,
    devicesLength: devices.length,
    shouldShowDelete: showDeleteAction && isAccessible,
  });

  const body = devices.map((device: Device) => ({
    id: device.id,
    cells: [
      {
        wrap: false,
        element: (
          <button
            onClick={() => onViewDevice && onViewDevice(device)}
            className="text-left text-blue-600 hover:underline"
          >
            {device.name}
          </button>
        ),
      },
      {
        wrap: false,
        text: device.deviceType
          ? device.deviceType.replace('_', ' ')
          : 'Unknown',
      },
      {
        wrap: false,
        text: device.status || 'Unknown',
      },
      {
        wrap: false,
        text: device.ipAddress || 'N/A',
      },
      {
        wrap: false,
        text: device.model || 'N/A',
      },
      {
        wrap: false,
        actions: [
          {
            text: 'View Live Feed',
            icon: (
              <BsCameraVideo className="text-[#606060] dark:text-textColor text-l ml-1" />
            ),
            onClick: () => onViewDevice && onViewDevice(device),
          },
          ...(onEditDevice
            ? [
                {
                  text: 'Edit Device',
                  icon: (
                    <ImPencil className="text-[#606060] dark:text-textColor text-l ml-1" />
                  ),
                  onClick: () => onEditDevice(device.id),
                },
              ]
            : []),
          {
            text: 'Delete Device',
            icon: <MdDeleteOutline className="text-lg" />,
            destructive: true,
            onClick: (event?: React.MouseEvent) =>
              onDeleteDevice && onDeleteDevice(device.id, event),
            // Don't set condition here - let the Table component handle it via actionConditions
          },
        ],
      },
    ],
  }));

  return (
    <div>
      <div className="overflow-x-auto overflow-y-auto flex-grow max-h-[calc(100vh-350px)]">
        <div className="bg-white dark:bg-surfaceColor rounded-[20px] overflow-hidden">
          <div className="p-0">
            {devices.length > 0 ? (
              <Table
                cols={cols}
                body={body}
                showDropdown={false}
                actionConditions={{
                  'Delete Device': showDeleteAction && isAccessible,
                }}
              />
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="text-center">
                  <h3 className="text-lg font-semibold mb-2">
                    No devices have been added to this zone yet.
                  </h3>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      {totalPages > 1 && (
        <div className="flex justify-end w-full mt-4">
          <ZoneGridPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
            primaryColor="#17355D"
          />
        </div>
      )}
      {totalRecords > 0 && (
        <div className="text-sm text-textColor mt-3">
          Showing {(currentPage - 1) * recordsPerPage + 1}-
          {Math.min(currentPage * recordsPerPage, totalRecords)} of{' '}
          {totalRecords} devices
        </div>
      )}
    </div>
  );
};

export default DeviceTable;
