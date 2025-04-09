import React, { useState } from 'react';
import ModalRightScreen from '../shared/ModalRightScreen';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import { Table } from '@/components/shared/table/Table';
import { ImPencil } from 'react-icons/im';
import { BsThreeDots } from 'react-icons/bs';
import { Zone } from 'services/zoneService';
import DeviceForm, { DeviceFormData } from './DeviceForm';
import { defaultHeaders } from '@/lib/common';
import toast from 'react-hot-toast';

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  zone: Zone;
  teamSlug: string;
  locationId: string;
  onAddDevice: (zoneId: string, device: any) => void;
}

const DeviceModal: React.FC<DeviceModalProps> = ({
  isOpen,
  onClose,
  zone,
  teamSlug,
  locationId,
  onAddDevice
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingDevice, setEditingDevice] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmitDevice = async (formData: DeviceFormData) => {
    try {
      setIsSubmitting(true);
      
      // Prepare device data for API
      const deviceData = {
        name: formData.name,
        deviceType: formData.type,
        serialNumber: formData.serialNumber,
        model: formData.model || null,
        manufacturer: formData.manufacturer || null,
        ipAddress: formData.ipAddress || null,
        macAddress: formData.macAddress || null,
        firmwareVersion: formData.firmwareVersion || null,
        status: formData.status,
        config: {
          ...formData.config,
          fps: typeof formData.config.fps === 'string' ? parseInt(formData.config.fps as string) : formData.config.fps
        }
      };

      if (editingDevice?.id) {
        // This would be a PUT request to update a device
        // Not implementing this yet, but we'd use a different endpoint
        toast.error("Editing devices is not implemented yet");
        setIsSubmitting(false);
        return;
      } else {
        // Create new device via API
        const response = await fetch(`/api/teams/${teamSlug}/zones/${zone.id}/devices`, {
          method: 'POST',
          headers: {
            ...defaultHeaders,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(deviceData),
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error?.message || 'Failed to create device');
        }

        const result = await response.json();
        
        // Add the new device to the UI
        onAddDevice(zone.id, result.data);
        toast.success("Device added successfully");
      }

      // Reset form state
      setShowAddForm(false);
      setEditingDevice(null);
    } catch (error) {
      console.error('Error submitting device:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to add device');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelForm = () => {
    setShowAddForm(false);
    setEditingDevice(null);
  };

  const handleEditDevice = (device: any) => {
    setEditingDevice(device);
    setShowAddForm(true);
  };

  const toggleAddDeviceForm = () => {
    if (!showAddForm) {
      setEditingDevice(null);
    }
    setShowAddForm(!showAddForm);
  };

  const handleModalClose = () => {
    setShowAddForm(false);
    setEditingDevice(null);
    onClose();
  };

  const devices = zone.devices || [];

  return (
    <ModalRightScreen isOpen={isOpen} onClose={handleModalClose} width="w-3/5">
      <ModalRightScreen.Header>
        <div>
          <ModalRightScreen.Title>
            Devices in Zone: <span className="text-[#DB282E]">{zone.name}</span>
          </ModalRightScreen.Title>
          <ModalRightScreen.Subtitle>
            Manage devices in this zone
          </ModalRightScreen.Subtitle>
        </div>
      </ModalRightScreen.Header>

      <ModalRightScreen.Content>
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-medium">Device List</h3>
          <ButtonFromTheme 
            onClick={toggleAddDeviceForm}
            className="px-4 py-2 rounded-md text-white"
          >
            {showAddForm ? 'Cancel' : 'Add New Device'}
          </ButtonFromTheme>
        </div>

        {showAddForm && (
          <DeviceForm 
            onSubmit={handleSubmitDevice}
            onCancel={handleCancelForm}
            initialData={editingDevice ? {
              name: editingDevice.name,
              type: editingDevice.deviceType,
              serialNumber: editingDevice.serialNumber,
              status: editingDevice.status,
              model: editingDevice.model,
              manufacturer: editingDevice.manufacturer,
              ipAddress: editingDevice.ipAddress,
              macAddress: editingDevice.macAddress,
              firmwareVersion: editingDevice.firmwareVersion,
              config: editingDevice.config || {
                connectionType: 'rtsp',
                authenticated: true,
                fps: 30,
                resolution: '1920x1080'
              }
            } : undefined}
            isEdit={!!editingDevice}
            isSubmitting={isSubmitting}
          />
        )}

        {!showAddForm && devices.length === 0 && (
          <div className="text-center py-8 bg-gray-50 dark:bg-surfaceColor rounded-md">
            <p className="text-gray-500 dark:text-gray-400">No devices found in this zone</p>
            <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
              Add a device to get started
            </p>
          </div>
        )}

        {!showAddForm && devices.length > 0 && (
          <Table
            cols={['Device Name', 'Type', 'Serial Number', 'Status', 'Actions']}
            body={devices.map((device) => {
              return {
                id: device.id || `device-${Date.now()}`,
                cells: [
                  { wrap: true, text: device.name || 'Unnamed Device' },
                  { wrap: true, text: device.deviceType || 'Unknown' },
                  { wrap: true, text: device.serialNumber || 'N/A' },
                  {
                    wrap: true,
                    element: (
                      <span
                        className={`px-2 py-1 rounded-full text-xs ${
                          device.status === 'ONLINE'
                            ? 'bg-green-100 text-green-800'
                            : device.status === 'OFFLINE'
                            ? 'bg-gray-100 text-gray-800'
                            : device.status === 'MAINTENANCE'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {device.status || 'Unknown'}
                      </span>
                    ),
                  },
                  {
                    actions: [
                      {
                        text: 'Edit',
                        icon: <ImPencil className="text-[#606060] dark:text-textColor" />,
                        onClick: () => handleEditDevice(device),
                      },
                      {
                        text: 'Options',
                        icon: <BsThreeDots className="text-[#606060] dark:text-textColor" />,
                        onClick: () => {
                          // Options action
                        },
                      },
                    ],
                  },
                ],
              };
            })}
          />
        )}
      </ModalRightScreen.Content>

      <ModalRightScreen.Footer>
        <ButtonFromTheme
          onClick={handleModalClose}
          outline={true}
          className="px-6 py-2 rounded-md border"
        >
          Close
        </ButtonFromTheme>
      </ModalRightScreen.Footer>
    </ModalRightScreen>
  );
};

export default DeviceModal;
