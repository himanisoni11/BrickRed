import React, { useState, useEffect, useMemo } from 'react';
import ModalRightScreen from '../shared/ModalRightScreen';
import { Zone } from 'services/zoneService';
import DeviceForm, { DeviceFormData } from '../devices/DeviceForm';
import toast from 'react-hot-toast';
import useZoneDevice, { DeviceData } from '../../hooks/useZoneDevice';
import { DeviceStatus, DeviceType } from '@prisma/client';

interface DeviceModalProps {
  isOpen: boolean;
  onClose: () => void;
  zone: Zone;
  teamSlug: string;
  locationId: string;
  onAddDevice: (zoneId: string, device: DeviceData) => void;
  initialDevice?: DeviceData | null;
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
  const [editingDevice, setEditingDevice] = useState<DeviceData | null>(null);
  const { updateDevice, isLoading } = useZoneDevice({ teamSlug, locationId });

  // When initialDevice changes, set the editing device
  useEffect(() => {
    if (initialDevice) {
      setEditingDevice(initialDevice);
    }
  }, [initialDevice]);

  const handleSubmitDevice = async (formData: DeviceFormData) => {
    try {
      // Prepare device data for API
      const deviceData: DeviceData = {
        name: formData.name,
        deviceType: DeviceType[formData.type as keyof typeof DeviceType],
        serialNumber: formData.serialNumber || null,
        model: formData.model || null,
        manufacturer: formData.manufacturer || null,
        ipAddress: formData.ipAddress || null,
        macAddress: formData.macAddress || null,
        firmwareVersion: formData.firmwareVersion || null,
        status: DeviceStatus[formData.status as keyof typeof DeviceStatus],
        config: {
          ...formData.config,
          fps: typeof formData.config.fps === 'string' 
            ? parseInt(formData.config.fps, 10) 
            : formData.config.fps,
        },
      };

      console.log('Device data to be sent:', deviceData);

      if (editingDevice?.id) {
        // Use the hook to update the device
        const updatedDevice = await updateDevice(zone.id, editingDevice.id, deviceData);
        
        if (updatedDevice) {
          toast.success('Device updated successfully');
          // Update the device in the UI
          onAddDevice(zone.id, updatedDevice);
          handleModalClose();
        }
      } else {
        // This shouldn't happen in edit-only mode, but handle just in case
        toast.error('Cannot create new device in edit mode');
      }
    } catch (error) {
      console.error('Error updating device:', error);
      toast.error(
        error instanceof Error ? error.message : 'Failed to update device'
      );
    }
  };

  const handleCancelForm = () => {
    handleModalClose();
  };

  const handleModalClose = () => {
    setEditingDevice(null);
    onClose();
  };

  // Convert DeviceData to DeviceFormData format to avoid type errors
  // Using useMemo for performance optimization
  const formInitialData = useMemo(() => {
    if (!editingDevice) return undefined;
    
    // Ensure fps is properly converted to a number
    const fps = editingDevice.config?.fps;
    const parsedFps = fps !== undefined 
      ? (typeof fps === 'string' ? parseInt(fps, 10) : fps) 
      : 30;
    
    return {
      name: editingDevice.name,
      type: String(editingDevice.deviceType),
      serialNumber: editingDevice.serialNumber ?? '',
      status: String(editingDevice.status),
      model: editingDevice.model ?? '',
      manufacturer: editingDevice.manufacturer ?? '',
      ipAddress: editingDevice.ipAddress ?? '',
      macAddress: editingDevice.macAddress ?? '',
      firmwareVersion: editingDevice.firmwareVersion ?? '',
      config: {
        connectionType: editingDevice.config?.connectionType || 'rtsp',
        rtspUrl: editingDevice.config?.rtspUrl || '',
        username: editingDevice.config?.username || '',
        password: editingDevice.config?.password || '', 
        fps: parsedFps,
        resolution: editingDevice.config?.resolution || '1920x1080',
        authenticated: editingDevice.config?.authenticated ?? true,
        apiEndpoint: editingDevice.config?.apiEndpoint || '',
        apiKey: editingDevice.config?.apiKey || '',
        webSocketUrl: editingDevice.config?.webSocketUrl || '',
      },
      ppeItems: editingDevice.ppeItems || [],
    };
  }, [editingDevice]);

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
        {editingDevice && (
          <DeviceForm
            onSubmit={handleSubmitDevice}
            onCancel={handleCancelForm}
            initialData={formInitialData}
            isEdit={true}
            isSubmitting={isLoading}
          />
        )}
      </ModalRightScreen.Content>
    </ModalRightScreen>
  );
};

export default DeviceModal;
