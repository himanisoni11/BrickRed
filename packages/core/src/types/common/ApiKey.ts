export interface ApiKey {
  id: string;
  name: string;
  teamId: string;
  hashedKey: string;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date | null;
  lastUsedAt: Date | null;
}

export type CreateApiKeyInput = Omit<ApiKey, 'id' | 'createdAt' | 'updatedAt' | 'lastUsedAt'>;
export type UpdateApiKeyInput = Partial<Pick<ApiKey, 'name' | 'expiresAt'>>;
