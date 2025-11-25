export interface User {
  id: string;
  name: string;
  email: string;
  emailVerified: Date | null;
  password: string | null;
  image: string | null;
  createdAt: Date;
  updatedAt: Date;
  invalid_login_attempts: number;
  lockedAt: Date | null;
  firstName: string;
  lastName: string;
  phone: string;

  // Relations
  accounts?: any[];
  invitations?: any[];
  notificationsRead?: any[];
  reportDownloads?: any[];
  sessions?: any[];
  teamMembers?: any[];
  userLicenses?: any[];
  userLocations?: any[];
  notifications?: any[];
}

export type CreateUserInput = Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'invalid_login_attempts' | 'lockedAt'>;
export type UpdateUserInput = Partial<CreateUserInput>;
