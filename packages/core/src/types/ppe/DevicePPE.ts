export interface DevicePPE {
  id: string;
  deviceId: string;
  createdAt: Date;
  teamPPEItemId: string;

  // Relations
  device?: any;
  teamPPEItem?: any;
}

export type CreateDevicePPEInput = Omit<DevicePPE, 'id' | 'createdAt' | 'device' | 'teamPPEItem'>;
