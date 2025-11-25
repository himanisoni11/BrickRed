import { DeviceType, DeviceStatus } from '../enums';

export interface Device {
  id: string;
  name: string;
  deviceType: DeviceType;
  serialNumber: string | null;
  model: string | null;
  manufacturer: string | null;
  ipAddress: string | null;
  macAddress: string | null;
  firmwareVersion: string | null;
  status: DeviceStatus;
  zoneId: string;
  createdAt: Date;
  updatedAt: Date;
  lastPing: Date | null;
  config: Record<string, any> | null;

  // Relations
  zone?: any;
  ppeItems?: any[];
  filterDevice?: any;
}

export type CreateDeviceInput = Omit<Device, 'id' | 'createdAt' | 'updatedAt' | 'zone' | 'ppeItems' | 'filterDevice'>;
export type UpdateDeviceInput = Partial<CreateDeviceInput>;
