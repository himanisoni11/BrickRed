export interface FilterDevice {
  id: string;
  filterId: string;
  deviceId: string;
  createdAt: Date;
  updatedAt: Date;

  // Relations
  device?: any;
  compliance?: any[];
  livestockDetections?: any[];
}

export type CreateFilterDeviceInput = Omit<FilterDevice, 'id' | 'createdAt' | 'updatedAt' | 'device' | 'compliance' | 'livestockDetections'>;
