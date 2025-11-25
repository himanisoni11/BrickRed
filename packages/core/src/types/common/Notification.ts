export interface Notification {
  id: string;
  type: string;
  message: string;
  title: string | null;
  teamId: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date | null;
  isGlobal: boolean;
  metadata: Record<string, any> | null;
  status: string;

  // Relations
  team?: any;
  readBy?: any[];
  users?: any[];
}

export type CreateNotificationInput = Omit<Notification, 'id' | 'createdAt' | 'updatedAt' | 'team' | 'readBy' | 'users'>;
export type UpdateNotificationInput = Partial<Pick<Notification, 'status' | 'metadata'>>;
