export interface UserLicense {
  id: string;
  userId: string;
  assignedAt: Date;
  expiresAt: Date | null;
  purchasedLicenseId: string;
}

export type CreateUserLicenseInput = Omit<UserLicense, 'id' | 'assignedAt'>;
