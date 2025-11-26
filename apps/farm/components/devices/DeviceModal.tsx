import React, { useState, useEffect, useRef } from 'react';
import { ModalRightScreen } from '@saas-monorepo/ui';
import { Zone } from '@/services/zoneService';
import DeviceForm from '../devices/DeviceForm';
import toast from 'react-hot-toast';
import useZoneDevice, { DeviceData } from '../../hooks/useZoneDevice';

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
  const { updateDevice, isLoading, getDevice } = useZoneDevice({
    teamSlug,
    locationId,
  });
  const deviceFetchedRef = useRef(false);
  const previousDeviceIdRef = useRef<string | null>(null);

  // Only fetch device details once when the modal is opened or when device changes
  useEffect(() => {
    const fetchDeviceDetails = async () => {
      // Only proceed if we have an initialDevice and modal is open
      if (!initialDevice || !isOpen) {
        return;
      }

      // Check if we've already fetched this device or if it's a new device
      const currentDeviceId = initialDevice.id;
      if (
        deviceFetchedRef.current &&
        previousDeviceIdRef.current === currentDeviceId
      ) {
        return; // Skip if we've already fetched this exact device
      }

      try {
        // Update refs to prevent duplicate fetches
        deviceFetchedRef.current = true;
        previousDeviceIdRef.current = currentDeviceId;

        // Fetch latest device data including filterDevice relation
        const deviceData = await getDevice(zone.id, initialDevice.id);
        if (deviceData) {
          setEditingDevice(deviceData);
        } else {
          // Fall back to initialDevice if fetch fails
          setEditingDevice(initialDevice);
          console.warn(
            'Could not fetch updated device details, using provided data'
          );
        }
      } catch (error) {
        console.error('Error fetching device details:', error);
        // Fall back to initialDevice
        setEditingDevice(initialDevice);
        toast.error('Could not retrieve latest device data');
      }
    };

    fetchDeviceDetails();

    // Reset the fetched flag when the modal closes
    return () => {
      if (!isOpen) {
        deviceFetchedRef.current = false;
      }
    };
  }, [isOpen, initialDevice?.id, zone.id, getDevice, initialDevice]);

  // When initialDevice changes, set the editing device with all required fields
  useEffect(() => {
    if (initialDevice) {
      // Only add missing fields, don't overwrite existing ones
      const completeDevice: DeviceData = {
        ...initialDevice,
        // Only set these if they're undefined/null
        serialNumber: initialDevice.serialNumber ?? '',
        model: initialDevice.model ?? '',
        manufacturer: initialDevice.manufacturer ?? '',
        ipAddress: initialDevice.ipAddress ?? '',
        macAddress: initialDevice.macAddress ?? '',
        firmwareVersion: initialDevice.firmwareVersion ?? '',
        config: {
          ...initialDevice.config, // Keep existing config values
          // Only set defaults for missing config values
          connectionType: initialDevice.config?.connectionType ?? 'http',
          rtspUrl: initialDevice.config?.rtspUrl ?? '',
          username: initialDevice.config?.username ?? '',
          password: initialDevice.config?.password ?? '',
          fps: initialDevice.config?.fps ?? 30,
          resolution: initialDevice.config?.resolution ?? '1920x1080',
          authenticated: initialDevice.config?.authenticated ?? true,
          apiEndpoint: initialDevice.config?.apiEndpoint ?? '',
          apiKey: initialDevice.config?.apiKey ?? '',
          webSocketUrl: initialDevice.config?.webSocketUrl ?? '',
        },
        ppeItems: initialDevice.ppeItems ?? [],
      };

      setEditingDevice(completeDevice);
    }
  }, [initialDevice]);

  const handleSubmitDevice = async (formData: DeviceData) => {
    try {
      // Add logging to verify the data being sent
      console.log('Submitting device update with data:', formData);

      // Create a minimal update payload with just the fields we want to update
      // This avoids sending unnecessary data that might cause conflicts
      const deviceData: DeviceData = {
        id: editingDevice?.id || '',
        zoneId: editingDevice?.zoneId || zone.id,
        name: formData.name,
        deviceType: formData.deviceType,
        status: formData.status,
        serialNumber: formData.serialNumber || '',
        model: formData.model || '',
        manufacturer: formData.manufacturer || '',
        ipAddress: formData.ipAddress || '',
        macAddress: formData.macAddress || '',
        firmwareVersion: formData.firmwareVersion || '',
        filterId: formData.filterId,
        config: formData.config ? { ...formData.config } : {},
        ppeItems: formData.ppeItems || [],
        // Include required timestamp fields
        createdAt: editingDevice?.createdAt || new Date().toISOString(),
        updatedAt: editingDevice?.updatedAt || new Date().toISOString(),
        lastPing: editingDevice?.lastPing || new Date().toISOString(),
      };

      // Only proceed if we have a valid editingDevice with an ID
      if (editingDevice?.id) {
        // Use the hook to update the device
        const updatedDevice = await updateDevice(
          zone.id,
          editingDevice.id,
          deviceData
        );

        if (updatedDevice) {
          toast.success('Device updated successfully');
          // Update the device in the UI
          onAddDevice(zone.id, updatedDevice);
          handleModalClose();
        } else {
          // If updateDevice returned null, show an error
          toast.error('Failed to update device - no response from server');
        }
      } else {
        // This shouldn't happen in edit-only mode, but handle just in case
        toast.error('Cannot update device - missing device ID');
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
    deviceFetchedRef.current = false; // Reset the fetch flag
    previousDeviceIdRef.current = null; // Reset the device ID reference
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
        {/* Only render the form when we have a complete editingDevice */}
        {editingDevice ? (
          <DeviceForm
            onSubmit={handleSubmitDevice}
            onCancel={handleCancelForm}
            initialData={editingDevice}
            isEdit={true}
            isSubmitting={isLoading}
          />
        ) : (
          <div className="flex justify-center items-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900 dark:border-gray-100"></div>
          </div>
        )}
      </ModalRightScreen.Content>
    </ModalRightScreen>
  );
};

export default DeviceModal;
