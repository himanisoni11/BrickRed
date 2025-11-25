export interface NotificationRead {
  id: string;
  notificationId: string;
  userId: string;
  readAt: Date;

  // Relations
  notification?: any;
  user?: any;
}

export type CreateNotificationReadInput = Omit<NotificationRead, 'id' | 'readAt' | 'notification' | 'user'>;
