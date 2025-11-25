export interface PasswordReset {
  id: number;
  email: string;
  token: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}

export type CreatePasswordResetInput = Omit<PasswordReset, 'id' | 'createdAt' | 'updatedAt'>;
