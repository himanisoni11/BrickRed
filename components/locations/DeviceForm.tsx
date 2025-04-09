import React from 'react';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import ButtonFromTheme from '../shared/ButtonFromTheme';

// Connection type options
const connectionTypes = [
  { value: 'rtsp', label: 'RTSP (Real Time Streaming Protocol)' },
  { value: 'webrtc', label: 'WebRTC' },
  { value: 'onvif', label: 'ONVIF' },
  { value: 'http', label: 'HTTP/HTTPS Stream' },
  { value: 'ws', label: 'WebSocket' },
];

// Resolution options
const resolutions = [
  '640x480',
  '1280x720',
  '1920x1080',
  '2560x1440',
  '3840x2160',
];

// Device types
const deviceTypes = [
  { value: 'CAMERA', label: 'Camera' },
  { value: 'SENSOR', label: 'Sensor' },
  { value: 'ACCESS_CONTROL', label: 'Access Control' },
  { value: 'OTHER', label: 'Other' },
];

// Device status options
const statusOptions = [
  { value: 'ONLINE', label: 'Online' },
  { value: 'OFFLINE', label: 'Offline' },
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'ERROR', label: 'Error' },
];

export interface DeviceFormData {
  name: string;
  type: string;
  serialNumber: string;
  status: string;
  model?: string;
  manufacturer?: string;
  ipAddress?: string;
  macAddress?: string;
  firmwareVersion?: string;
  config: {
    connectionType: string;
    rtspUrl?: string;
    username?: string;
    password?: string;
    fps?: number;
    resolution?: string;
    authenticated?: boolean;
    apiEndpoint?: string;
    apiKey?: string;
    webSocketUrl?: string;
  };
}

interface DeviceFormProps {
  onSubmit: (formData: DeviceFormData) => void;
  onCancel: () => void;
  initialData?: Partial<DeviceFormData>;
  isEdit?: boolean;
  isSubmitting?: boolean;
}

const DeviceForm: React.FC<DeviceFormProps> = ({
  onSubmit,
  onCancel,
  initialData,
  isEdit = false,
  isSubmitting = false,
}) => {
  // Create default initial values
  const defaultValues: DeviceFormData = {
    name: '',
    type: 'CAMERA',
    serialNumber: '',
    status: 'OFFLINE',
    model: '',
    manufacturer: '',
    ipAddress: '',
    macAddress: '',
    firmwareVersion: '',
    config: {
      connectionType: 'rtsp',
      rtspUrl: '',
      username: '',
      password: '',
      fps: 30,
      resolution: '1920x1080',
      authenticated: true,
      apiEndpoint: '',
      apiKey: '',
      webSocketUrl: '',
    },
  };

  // Initialize form with Formik
  const formik = useFormik({
    initialValues: initialData ? {
      name: initialData.name || '',
      type: initialData.type || 'CAMERA',
      serialNumber: initialData.serialNumber || '',
      status: initialData.status || 'OFFLINE',
      model: initialData.model || '',
      manufacturer: initialData.manufacturer || '',
      ipAddress: initialData.ipAddress || '',
      macAddress: initialData.macAddress || '',
      firmwareVersion: initialData.firmwareVersion || '',
      config: {
        connectionType: initialData.config?.connectionType || 'rtsp',
        rtspUrl: initialData.config?.rtspUrl || '',
        username: initialData.config?.username || '',
        password: initialData.config?.password || '',
        fps: initialData.config?.fps || 30,
        resolution: initialData.config?.resolution || '1920x1080',
        authenticated: initialData.config?.authenticated !== undefined ? initialData.config.authenticated : true,
        apiEndpoint: initialData.config?.apiEndpoint || '',
        apiKey: initialData.config?.apiKey || '',
        webSocketUrl: initialData.config?.webSocketUrl || '',
      },
    } : defaultValues,
    validationSchema: Yup.object({
      name: Yup.string().required('Device name is required'),
      serialNumber: Yup.string().required('Serial number is required'),
      // Add more validation as needed
    }),
    onSubmit: (values) => {
      // Connection-specific validation
      if (values.config.connectionType === 'rtsp') {
        if (!values.config.rtspUrl) {
          alert('RTSP URL is required for RTSP connection type');
          return;
        }
        if (values.config.authenticated && (!values.config.username || !values.config.password)) {
          alert('Username and Password are required when authentication is enabled');
          return;
        }
      } else if (values.config.connectionType === 'http' && !values.config.apiEndpoint) {
        alert('API Endpoint is required for HTTP connection type');
        return;
      } else if (values.config.connectionType === 'ws' && !values.config.webSocketUrl) {
        alert('WebSocket URL is required for WebSocket connection type');
        return;
      }

      onSubmit(values);
      formik.resetForm();
    },
  });

  const handleCancel = () => {
    formik.resetForm();
    onCancel();
  };

  // Render connection-specific fields based on selected connection type
  const renderConnectionSpecificFields = () => {
    const { connectionType } = formik.values.config;

    switch (connectionType) {
      case 'rtsp':
        return (
          <>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">RTSP URL*</label>
              <input
                type="text"
                id="config.rtspUrl"
                name="config.rtspUrl"
                value={formik.values.config.rtspUrl || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
                placeholder="rtsp://username:password@ip:port/stream"
              />
              <p className="text-xs text-gray-500 mt-1">Format: rtsp://username:password@ip:port/stream</p>
            </div>

            <div className="col-span-2 mb-2">
              <div className="flex items-center mb-2">
                <input
                  type="checkbox"
                  id="config.authenticated"
                  name="config.authenticated"
                  checked={formik.values.config.authenticated}
                  onChange={formik.handleChange}
                  className="mr-2"
                />
                <label htmlFor="config.authenticated" className="text-sm font-medium">
                  Requires Authentication
                </label>
              </div>
            </div>

            {formik.values.config.authenticated && (
              <div className="grid grid-cols-2 gap-4 col-span-2">
                <div>
                  <label className="block text-sm font-medium mb-1">Username*</label>
                  <input
                    type="text"
                    id="config.username"
                    name="config.username"
                    value={formik.values.config.username || ''}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
                    placeholder="admin"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Password*</label>
                  <input
                    type="password"
                    id="config.password"
                    name="config.password"
                    value={formik.values.config.password || ''}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                    className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            )}
          </>
        );
      case 'http':
        return (
          <>
            <div className="col-span-2">
              <label className="block text-sm font-medium mb-1">API Endpoint*</label>
              <input
                type="text"
                id="config.apiEndpoint"
                name="config.apiEndpoint"
                value={formik.values.config.apiEndpoint || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
                placeholder="https://api.example.com/stream"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">API Key</label>
              <input
                type="text"
                id="config.apiKey"
                name="config.apiKey"
                value={formik.values.config.apiKey || ''}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
                placeholder="Enter API key"
              />
            </div>
          </>
        );
      case 'ws':
        return (
          <div className="col-span-2">
            <label className="block text-sm font-medium mb-1">WebSocket URL*</label>
            <input
              type="text"
              id="config.webSocketUrl"
              name="config.webSocketUrl"
              value={formik.values.config.webSocketUrl || ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              placeholder="ws://server:port/stream"
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <form onSubmit={formik.handleSubmit} className="bg-gray-50 dark:bg-surfaceColor p-5 rounded-md border border-gray-200 dark:border-borderColor">
      {/* Basic Information Section */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
          Basic Information
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Device Name*
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              placeholder="Enter device name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Type
            </label>
            <select
              id="type"
              name="type"
              value={formik.values.type}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
            >
              {deviceTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Serial Number*
            </label>
            <input
              type="text"
              id="serialNumber"
              name="serialNumber"
              value={formik.values.serialNumber}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              placeholder="Enter serial number"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={formik.values.status}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
            >
              {statusOptions.map(status => (
                <option key={status.value} value={status.value}>
                  {status.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Additional Details Section */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
          Additional Details
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Model
            </label>
            <input
              type="text"
              id="model"
              name="model"
              value={formik.values.model || ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              placeholder="e.g., DH-SD59230U-HNI"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Manufacturer
            </label>
            <input
              type="text"
              id="manufacturer"
              name="manufacturer"
              value={formik.values.manufacturer || ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              placeholder="e.g., Dahua"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              IP Address
            </label>
            <input
              type="text"
              id="ipAddress"
              name="ipAddress"
              value={formik.values.ipAddress || ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              placeholder="e.g., 192.168.1.100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              MAC Address
            </label>
            <input
              type="text"
              id="macAddress"
              name="macAddress"
              value={formik.values.macAddress || ''}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
              placeholder="e.g., 00:11:22:33:44:55"
            />
          </div>
        </div>
      </div>

      {/* Connection Settings Section */}
      <div className="mb-6">
        <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300 uppercase tracking-wider">
          Connection Settings
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
              Connection Type
            </label>
            <select
              id="config.connectionType"
              name="config.connectionType"
              value={formik.values.config.connectionType}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
            >
              {connectionTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          {formik.values.type === 'CAMERA' && (
            <>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Resolution
                </label>
                <select
                  id="config.resolution"
                  name="config.resolution"
                  value={formik.values.config.resolution || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
                >
                  {resolutions.map((res) => (
                    <option key={res} value={res}>
                      {res}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  FPS
                </label>
                <input
                  type="number"
                  id="config.fps"
                  name="config.fps"
                  value={formik.values.config.fps || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  min="1"
                  max="60"
                  className="w-full p-2 border border-gray-300 dark:border-borderColor dark:bg-surfaceColor rounded-md"
                  placeholder="e.g., 30"
                />
              </div>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {renderConnectionSpecificFields()}
        </div>
      </div>

      <div className="flex justify-end gap-3">
        <ButtonFromTheme
          type="button"
          onClick={handleCancel}
          outline={true}
          className="px-4 py-2 text-sm font-medium rounded-md"
          disabled={isSubmitting}
        >
          Cancel
        </ButtonFromTheme>
        <ButtonFromTheme
          type="submit"
          className="px-4 py-2 text-sm font-medium text-white rounded-md"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : isEdit ? 'Update Device' : 'Save Device'}
        </ButtonFromTheme>
      </div>
    </form>
  );
};

export default DeviceForm;
