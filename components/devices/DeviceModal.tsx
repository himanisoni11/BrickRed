import React, { useState, useEffect } from 'react';
import ModalRightScreen from '../shared/ModalRightScreen';
import ButtonFromTheme from '../shared/ButtonFromTheme';
import { Zone } from 'services/zoneService';
import DeviceForm, { DeviceFormData } from '../devices/DeviceForm';
import toast from 'react-hot-toast';

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  zone: Zone;
  teamSlug: string;
  locationId: string;
  onAddDevice: (zoneId: string, device: any) => void;
  initialDevice?: any;
}

const DeviceModal: React.FC<DeviceModalProps> = ({
  isOpen,
  onClose,
  zone,
  teamSlug,
  locationId,
  onAddDevice,
  initialDevice = null,
}) => {
  const [editingDevice, setEditingDevice] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // When initialDevice changes, set the editing device
  useEffect(() => {
    if (initialDevice) {
      setEditingDevice(initialDevice);
    }
  }, [initialDevice]);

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
          fps:
            typeof formData.config.fps === 'string'
              ? parseInt(formData.config.fps as string)
              : formData.config.fps,
        },
      };

      if (editingDevice?.id) {
        // This is an update request - Updated endpoint path
        const response = await fetch(
          `/api/teams/${teamSlug}/locations/${locationId}/zones/${zone.id}/devices/${editingDevice.id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(deviceData),
          }
        );

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(
            errorData.error?.message || 'Failed to update device'
          );
        }

        const result = await response.json();

        // Update the device in the UI
        onAddDevice(zone.id, result.data);
        toast.success('Device updated successfully');
        handleModalClose();
      } else {
        // This shouldn't happen in edit-only mode, but handle just in case
        toast.error('Cannot create new device in edit mode');
      }
    } catch (error) {
      console.error('Error updating device:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to update device'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelForm = () => {
    handleModalClose();
  };

  const handleModalClose = () => {
    setEditingDevice(null);
    onClose();
  };

  return (
    <ModalRightScreen isOpen={isOpen} onClose={handleModalClose} width="w-2/5">
      <ModalRightScreen.Header>
        <div>
          <ModalRightScreen.Title>Edit Device</ModalRightScreen.Title>
          <ModalRightScreen.Subtitle className="mt-1">
            Update device details in zone:{' '}
            <span className="text-[#DB282E]">{zone.name}</span>
          </ModalRightScreen.Subtitle>
        </div>
      </ModalRightScreen.Header>

      <ModalRightScreen.Content>
        <DeviceForm
          onSubmit={handleSubmitDevice}
          onCancel={handleCancelForm}
          initialData={
            editingDevice
              ? {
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
                    resolution: '1920x1080',
                  },
                }
              : undefined
          }
          isEdit={true}
          isSubmitting={isSubmitting}
        />
      </ModalRightScreen.Content>

      {/* <ModalRightScreen.Footer>
        <div className="flex justify-between w-full">
          <ButtonFromTheme
            onClick={handleCancelForm}
            outline={true}
            className="px-6 py-2 rounded-md border"
          >
            Cancel
          </ButtonFromTheme>
          <ButtonFromTheme
            onClick={() => document.getElementById('deviceFormSubmit')?.click()}
            className="px-6 py-2 rounded-md text-white"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </ButtonFromTheme>
        </div>
      </ModalRightScreen.Footer> */}
    </ModalRightScreen>
  );
};

export default DeviceModal;
